package com.durhammusicacademy.midi;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.le.ScanFilter;
import android.bluetooth.le.ScanResult;
import android.companion.AssociationInfo;
import android.companion.AssociationRequest;
import android.companion.BluetoothLeDeviceFilter;
import android.companion.CompanionDeviceManager;
import android.content.Context;
import android.content.Intent;
import android.content.IntentSender;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.media.midi.MidiDevice;
import android.media.midi.MidiDeviceInfo;
import android.media.midi.MidiManager;
import android.media.midi.MidiOutputPort;
import android.media.midi.MidiReceiver;
import android.net.MacAddress;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelUuid;
import android.os.Parcelable;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Logger;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * One Path Away MIDI plugin, Android side. It does what the iPhone plugin does, with Android's own MIDI service.
 *
 * Android's web view has no Web MIDI, so this plugin listens to keyboards natively and hands each key to the page.
 * It connects to every MIDI keyboard the phone or tablet can see: USB keyboards (USB-C cable or OTG adapter)
 * and Bluetooth MIDI keyboards picked in Android's own device chooser. Bluetooth keyboards picked once are
 * remembered and reconnected the next time the app opens.
 *
 * JavaScript side (window.Capacitor.Plugins.Midi), the same as on iPhone:
 *   listSources()          -> { sources: [{ id, name }] }  also connects to all of them
 *   connectAll()           -> same as listSources
 *   showBluetoothPicker()  -> shows Android's chooser for nearby Bluetooth MIDI keyboards, resolves with sources
 * Events:
 *   "midiMessage"     { sourceId, data: [status, data1, data2] }  note on, note off and controllers (CC64 is the pedal)
 *   "sourcesChanged"  { sources: [{ id, name }] }                 a keyboard was plugged in, paired or removed
 */
@CapacitorPlugin(
    name = "Midi",
    permissions = { @Permission(alias = MidiPlugin.BLUETOOTH, strings = { Manifest.permission.BLUETOOTH_CONNECT }) }
)
@SuppressLint("MissingPermission") // Bluetooth calls happen only after Nearby devices is allowed (Android 12+)
public class MidiPlugin extends Plugin {

    static final String BLUETOOTH = "bluetooth";
    private static final String TAG = "OpaMidi";
    private static final String PREFS = "opa_midi";
    private static final String KEY_BT = "bluetooth_keyboards";
    /** Every Bluetooth LE MIDI keyboard advertises this service. */
    private static final ParcelUuid MIDI_SERVICE = ParcelUuid.fromString("03B80E5A-EDE8-4B33-A751-6CE34EC4C700");
    private static final long OPEN_WAIT_MS = 3000;
    private static final long BLUETOOTH_GIVE_UP_MS = 20000;
    private static final long BLUETOOTH_WAIT_MS = 15000;

    private Handler main;
    private MidiManager midi;
    private boolean started = false;
    private boolean refreshPending = false;

    /** Open devices by Android's device id. */
    private final Map<Integer, MidiDevice> devices = new HashMap<>();
    /** Device ids being opened right now. */
    private final Set<Integer> opening = new HashSet<>();
    /** Open output ports (what a keyboard sends), by the id the page sees: "deviceId:port". */
    private final Map<String, MidiOutputPort> ports = new LinkedHashMap<>();
    private final Map<String, String> names = new LinkedHashMap<>();
    /** Bluetooth keyboards this plugin opened itself, by address, and those being opened. */
    private final Map<String, Integer> bluetoothOpen = new HashMap<>();
    private final Set<String> bluetoothOpening = new HashSet<>();

    private final List<PluginCall> waitingForOpen = new ArrayList<>();
    private PluginCall pickerCall;
    private String pickerAddress;
    private ActivityResultLauncher<IntentSenderRequest> chooserLauncher;

    private final MidiManager.DeviceCallback deviceCallback = new MidiManager.DeviceCallback() {
        @Override
        public void onDeviceAdded(MidiDeviceInfo info) {
            openDevice(info);
        }

        @Override
        public void onDeviceRemoved(MidiDeviceInfo info) {
            closeDevice(info.getId());
            scheduleRefresh();
        }
    };

    @Override
    public void load() {
        main = new Handler(Looper.getMainLooper());
        if (getContext().getPackageManager().hasSystemFeature(PackageManager.FEATURE_MIDI)) {
            midi = (MidiManager) getContext().getSystemService(Context.MIDI_SERVICE);
        }
        // Must be registered while the screen is being created, so it happens here rather than on the first tap.
        try {
            chooserLauncher = getActivity().registerForActivityResult(
                new ActivityResultContracts.StartIntentSenderForResult(),
                this::onChooserResult
            );
        } catch (Exception e) {
            Logger.error(TAG, "Could not prepare the Bluetooth chooser", e);
        }
    }

    // ---------------------------------------------------------------- Methods called from the page

    @PluginMethod
    public void listSources(PluginCall call) {
        main.post(() -> {
            if (!startIfNeeded()) {
                call.reject("This device has no MIDI support.");
                return;
            }
            // Reconnect Bluetooth keyboards picked before (one may have been switched off and on again).
            reopenRememberedBluetooth();
            if (opening.isEmpty() && bluetoothOpening.isEmpty()) {
                call.resolve(sourcesResult());
                return;
            }
            // A keyboard takes a moment to open. Wait for it, so the page does not think nothing
            // is connected and offer the Bluetooth chooser instead.
            waitingForOpen.add(call);
            main.postDelayed(this::resolveWaiting, OPEN_WAIT_MS);
        });
    }

    @PluginMethod
    public void connectAll(PluginCall call) {
        listSources(call);
    }

    @PluginMethod
    public void showBluetoothPicker(PluginCall call) {
        main.post(() -> {
            if (!startIfNeeded()) {
                call.reject("This device has no MIDI support.");
                return;
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && getPermissionState(BLUETOOTH) != PermissionState.GRANTED) {
                requestPermissionForAlias(BLUETOOTH, call, "bluetoothPermissionDone");
                return;
            }
            showChooser(call);
        });
    }

    @PermissionCallback
    private void bluetoothPermissionDone(PluginCall call) {
        if (getPermissionState(BLUETOOTH) != PermissionState.GRANTED) {
            // Nearby devices was turned down: USB keyboards still work.
            call.resolve(sourcesResult());
            return;
        }
        reopenRememberedBluetooth();
        showChooser(call);
    }

    // ---------------------------------------------------------------- Bluetooth chooser

    @SuppressWarnings("deprecation")
    private void showChooser(PluginCall call) {
        BluetoothAdapter adapter = bluetoothAdapter();
        CompanionDeviceManager cdm = (CompanionDeviceManager) getContext().getSystemService(Context.COMPANION_DEVICE_SERVICE);
        if (adapter == null || cdm == null || chooserLauncher == null) {
            call.resolve(sourcesResult());
            return;
        }
        if (!isEnabled(adapter)) {
            // Ask Android to turn Bluetooth on, then show the chooser.
            try {
                startActivityForResult(call, new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE), "bluetoothTurnedOn");
            } catch (Exception e) {
                call.resolve(sourcesResult());
            }
            return;
        }
        if (pickerCall != null) {
            pickerCall.resolve(sourcesResult());
        }
        pickerCall = call;
        pickerAddress = null;

        ScanFilter scan = new ScanFilter.Builder().setServiceUuid(MIDI_SERVICE).build();
        BluetoothLeDeviceFilter filter = new BluetoothLeDeviceFilter.Builder().setScanFilter(scan).build();
        AssociationRequest request = new AssociationRequest.Builder().addDeviceFilter(filter).setSingleDevice(false).build();
        try {
            cdm.associate(request, new CompanionDeviceManager.Callback() {
                @Override
                public void onDeviceFound(IntentSender chooser) {
                    launchChooser(chooser);
                }

                @Override
                public void onAssociationPending(IntentSender chooser) {
                    launchChooser(chooser);
                }

                @Override
                public void onFailure(CharSequence error) {
                    Logger.info(TAG, "Bluetooth chooser closed: " + error);
                    finishPicker();
                }
            }, main);
        } catch (Exception e) {
            Logger.error(TAG, "Could not show the Bluetooth chooser", e);
            finishPicker();
        }
    }

    @com.getcapacitor.annotation.ActivityCallback
    private void bluetoothTurnedOn(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (isEnabled(bluetoothAdapter())) {
            reopenRememberedBluetooth();
            showChooser(call);
        } else {
            call.resolve(sourcesResult());
        }
    }

    private void launchChooser(IntentSender chooser) {
        try {
            chooserLauncher.launch(new IntentSenderRequest.Builder(chooser).build());
        } catch (Exception e) {
            Logger.error(TAG, "Could not open the Bluetooth chooser", e);
            finishPicker();
        }
    }

    private void onChooserResult(ActivityResult result) {
        Intent data = result.getData();
        String address = result.getResultCode() == Activity.RESULT_OK ? addressFrom(data) : null;
        if (address == null) {
            finishPicker();
            return;
        }
        remember(address);
        pickerAddress = address;
        if (bluetoothOpen.containsKey(address)) {
            finishPicker();
            return;
        }
        openBluetooth(address);
        // Do not leave the page waiting if the keyboard never answers.
        main.postDelayed(() -> {
            if (pickerCall != null && address.equals(pickerAddress)) finishPicker();
        }, BLUETOOTH_WAIT_MS);
    }

    @SuppressWarnings("deprecation")
    private static String addressFrom(Intent data) {
        if (data == null) return null;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            AssociationInfo info = data.getParcelableExtra(CompanionDeviceManager.EXTRA_ASSOCIATION, AssociationInfo.class);
            if (info != null) {
                MacAddress mac = info.getDeviceMacAddress();
                if (mac != null) return mac.toString().toUpperCase(Locale.US);
            }
        }
        Parcelable picked = data.getParcelableExtra(CompanionDeviceManager.EXTRA_DEVICE);
        if (picked instanceof ScanResult) return ((ScanResult) picked).getDevice().getAddress();
        if (picked instanceof BluetoothDevice) return ((BluetoothDevice) picked).getAddress();
        return null;
    }

    private void finishPicker() {
        if (pickerCall != null) {
            pickerCall.resolve(sourcesResult());
            pickerCall = null;
        }
        pickerAddress = null;
        notifyListeners("sourcesChanged", sourcesResult());
    }

    // ---------------------------------------------------------------- Opening keyboards

    /** Starts listening the first time it is needed. Main thread only. */
    @SuppressWarnings("deprecation")
    private boolean startIfNeeded() {
        if (midi == null) return false;
        if (started) return true;
        started = true;
        midi.registerDeviceCallback(deviceCallback, main);
        for (MidiDeviceInfo info : allDevices()) openDevice(info);
        reopenRememberedBluetooth();
        return true;
    }

    @SuppressWarnings("deprecation")
    private MidiDeviceInfo[] allDevices() {
        return midi.getDevices();
    }

    private void openDevice(MidiDeviceInfo info) {
        if (midi == null || info == null) return;
        int id = info.getId();
        if (devices.containsKey(id) || opening.contains(id) || info.getOutputPortCount() == 0) return;
        if (info.getType() == MidiDeviceInfo.TYPE_BLUETOOTH) {
            String address = bluetoothAddressOf(info);
            if (address != null && (bluetoothOpen.containsKey(address) || bluetoothOpening.contains(address))) return;
        }
        opening.add(id);
        midi.openDevice(info, device -> {
            opening.remove(id);
            if (device != null) {
                devices.put(id, device);
                connectPorts(device);
            }
            scheduleRefresh();
            if (opening.isEmpty() && bluetoothOpening.isEmpty()) resolveWaiting();
        }, main);
    }

    private void openBluetooth(String address) {
        if (midi == null || bluetoothOpen.containsKey(address) || bluetoothOpening.contains(address)) return;
        BluetoothAdapter adapter = bluetoothAdapter();
        if (adapter == null || !isEnabled(adapter) || !BluetoothAdapter.checkBluetoothAddress(address)) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && getPermissionState(BLUETOOTH) != PermissionState.GRANTED) return;
        try {
            BluetoothDevice remote = adapter.getRemoteDevice(address);
            bluetoothOpening.add(address);
            midi.openBluetoothDevice(remote, device -> {
                bluetoothOpening.remove(address);
                if (device != null) {
                    int id = device.getInfo().getId();
                    MidiDevice earlier = devices.get(id);
                    if (earlier != null && earlier != device) closeDevice(id);
                    devices.put(id, device);
                    bluetoothOpen.put(address, id);
                    connectPorts(device);
                }
                if (pickerCall != null && address.equals(pickerAddress)) {
                    finishPicker();
                } else {
                    scheduleRefresh();
                }
                if (opening.isEmpty() && bluetoothOpening.isEmpty()) resolveWaiting();
            }, main);
            // A keyboard that is switched off may never answer; let a later tap try again.
            main.postDelayed(() -> bluetoothOpening.remove(address), BLUETOOTH_GIVE_UP_MS);
        } catch (SecurityException | IllegalArgumentException e) {
            bluetoothOpening.remove(address);
            Logger.error(TAG, "Could not open the Bluetooth keyboard", e);
        }
    }

    private void reopenRememberedBluetooth() {
        for (String address : remembered()) openBluetooth(address);
    }

    private void connectPorts(MidiDevice device) {
        MidiDeviceInfo info = device.getInfo();
        int count = info.getOutputPortCount();
        for (MidiDeviceInfo.PortInfo p : info.getPorts()) {
            if (p.getType() != MidiDeviceInfo.PortInfo.TYPE_OUTPUT) continue;
            String id = info.getId() + ":" + p.getPortNumber();
            if (ports.containsKey(id)) continue;
            MidiOutputPort port = device.openOutputPort(p.getPortNumber());
            if (port == null) continue; // another app is using this port
            port.connect(new Parser(id));
            ports.put(id, port);
            names.put(id, displayName(info, p, count));
        }
    }

    private void closeDevice(int deviceId) {
        String prefix = deviceId + ":";
        Iterator<Map.Entry<String, MidiOutputPort>> it = ports.entrySet().iterator();
        while (it.hasNext()) {
            Map.Entry<String, MidiOutputPort> e = it.next();
            if (!e.getKey().startsWith(prefix)) continue;
            try {
                e.getValue().close();
            } catch (Exception ignored) {}
            names.remove(e.getKey());
            it.remove();
        }
        MidiDevice device = devices.remove(deviceId);
        if (device != null) {
            try {
                device.close();
            } catch (Exception ignored) {}
        }
        bluetoothOpen.values().removeIf(v -> v == deviceId);
    }

    private void resolveWaiting() {
        if (waitingForOpen.isEmpty()) return;
        JSObject result = sourcesResult();
        for (PluginCall c : waitingForOpen) c.resolve(result);
        waitingForOpen.clear();
    }

    /** Several changes arrive together when a keyboard connects; tell the page once. */
    private void scheduleRefresh() {
        if (refreshPending) return;
        refreshPending = true;
        main.postDelayed(() -> {
            refreshPending = false;
            notifyListeners("sourcesChanged", sourcesResult());
        }, 300);
    }

    private JSObject sourcesResult() {
        JSArray list = new JSArray();
        for (Map.Entry<String, String> e : names.entrySet()) {
            JSObject s = new JSObject();
            s.put("id", e.getKey());
            s.put("name", e.getValue());
            list.put(s);
        }
        JSObject result = new JSObject();
        result.put("sources", list);
        return result;
    }

    private static String displayName(MidiDeviceInfo info, MidiDeviceInfo.PortInfo port, int outputCount) {
        Bundle props = info.getProperties();
        String name = props.getString(MidiDeviceInfo.PROPERTY_NAME);
        if (name == null || name.isEmpty()) name = props.getString(MidiDeviceInfo.PROPERTY_PRODUCT);
        if (name == null || name.isEmpty()) name = "MIDI keyboard";
        if (outputCount > 1) {
            String portName = port.getName();
            name = name + " " + ((portName == null || portName.isEmpty()) ? String.valueOf(port.getPortNumber() + 1) : portName);
        }
        return name;
    }

    @SuppressWarnings("deprecation")
    private static String bluetoothAddressOf(MidiDeviceInfo info) {
        Object d = info.getProperties().get(MidiDeviceInfo.PROPERTY_BLUETOOTH_DEVICE);
        return d instanceof BluetoothDevice ? ((BluetoothDevice) d).getAddress() : null;
    }

    private BluetoothAdapter bluetoothAdapter() {
        BluetoothManager bm = (BluetoothManager) getContext().getSystemService(Context.BLUETOOTH_SERVICE);
        return bm == null ? null : bm.getAdapter();
    }

    private static boolean isEnabled(BluetoothAdapter adapter) {
        try {
            return adapter != null && adapter.isEnabled();
        } catch (SecurityException e) {
            return false;
        }
    }

    private Set<String> remembered() {
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        return new HashSet<>(prefs.getStringSet(KEY_BT, new HashSet<>()));
    }

    private void remember(String address) {
        Set<String> all = remembered();
        all.add(address);
        getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putStringSet(KEY_BT, all).apply();
    }

    @Override
    protected void handleOnDestroy() {
        if (midi != null && started) {
            try {
                midi.unregisterDeviceCallback(deviceCallback);
            } catch (Exception ignored) {}
        }
        for (Integer id : new ArrayList<>(devices.keySet())) closeDevice(id);
        started = false;
    }

    // ---------------------------------------------------------------- Incoming notes

    /**
     * Reads the bytes a keyboard sends (on a MIDI thread) and passes note on, note off and controller
     * changes (the sustain pedal is controller 64) to the page. Handles running status and skips
     * clock, active sensing and system exclusive messages.
     */
    private final class Parser extends MidiReceiver {
        private final String sourceId;
        private int status = 0;
        private int need = 0;
        private int have = 0;
        private final int[] bytes = new int[2];
        private boolean sysex = false;

        Parser(String sourceId) {
            this.sourceId = sourceId;
        }

        @Override
        public void onSend(byte[] msg, int offset, int count, long timestamp) {
            for (int i = offset; i < offset + count; i++) {
                int b = msg[i] & 0xFF;
                if (b >= 0xF8) continue; // clock and other real-time bytes can come at any point
                if (b >= 0x80) {
                    if (b == 0xF0) {
                        sysex = true;
                        status = 0;
                        continue;
                    }
                    sysex = false;
                    if (b == 0xF7) {
                        status = 0;
                        continue;
                    }
                    status = b;
                    need = dataLength(b);
                    have = 0;
                    continue;
                }
                if (sysex || status == 0) continue;
                bytes[have++] = b;
                if (have < need) continue;
                have = 0;
                int command = status & 0xF0;
                if (command == 0x80 || command == 0x90 || command == 0xB0) {
                    send(status, bytes[0], bytes[1]);
                }
                if (status >= 0xF0) status = 0; // system messages have no running status
            }
        }

        private void send(int s, int d1, int d2) {
            JSArray data = new JSArray();
            data.put(s);
            data.put(d1);
            data.put(d2);
            JSObject event = new JSObject();
            event.put("sourceId", sourceId);
            event.put("data", data);
            main.post(() -> notifyListeners("midiMessage", event));
        }
    }

    private static int dataLength(int status) {
        if (status >= 0xF0) {
            if (status == 0xF1 || status == 0xF3) return 1;
            if (status == 0xF2) return 2;
            return 0;
        }
        int command = status & 0xF0;
        return (command == 0xC0 || command == 0xD0) ? 1 : 2;
    }
}
