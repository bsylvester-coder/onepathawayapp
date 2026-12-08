import Foundation
import UIKit
import CoreMIDI
import CoreAudioKit
import Capacitor

/// One Path Away MIDI plugin.
///
/// Safari and the iPhone web view have no Web MIDI, so this plugin listens to keyboards through
/// Apple's CoreMIDI instead and hands each key to the page. It connects to every MIDI input the
/// iPhone can see: USB keyboards (through a Lightning or USB-C adapter), Bluetooth MIDI keyboards
/// paired with the picker below, and network MIDI sessions when one is on.
///
/// JavaScript side (window.Capacitor.Plugins.Midi):
///   listSources()          -> { sources: [{ id, name }] }  also connects to all of them
///   connectAll()           -> same as listSources
///   showBluetoothPicker()  -> shows Apple's Bluetooth MIDI screen, resolves with sources when closed
/// Events:
///   "midiMessage"     { sourceId, data: [status, data1, data2] }  note on, note off and controllers (CC64 is the pedal)
///   "sourcesChanged"  { sources: [{ id, name }] }                 a keyboard was plugged in, paired or removed
@objc(MidiPlugin)
public class MidiPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MidiPlugin"
    public let jsName = "Midi"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "listSources", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "connectAll", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showBluetoothPicker", returnType: CAPPluginReturnPromise)
    ]

    private var client = MIDIClientRef()
    private var inputPort = MIDIPortRef()
    private var started = false
    private var pickerCall: CAPPluginCall?
    private var refreshPending = false

    // MARK: - Methods called from the page

    @objc func listSources(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let status = self.startIfNeeded()
            if status != noErr {
                call.reject("Could not start MIDI (error \(status)).")
                return
            }
            call.resolve(["sources": self.connectAllSources()])
        }
    }

    @objc func connectAll(_ call: CAPPluginCall) {
        listSources(call)
    }

    @objc func showBluetoothPicker(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let status = self.startIfNeeded()
            if status != noErr {
                call.reject("Could not start MIDI (error \(status)).")
                return
            }
            guard let presenter = self.bridge?.viewController else {
                call.reject("There is no screen to show the Bluetooth picker on.")
                return
            }
            if let earlier = self.pickerCall {
                earlier.resolve(["sources": self.connectAllSources()])
            }
            self.pickerCall = call

            let picker = CABTMIDICentralViewController()
            picker.title = "Bluetooth keyboards"
            picker.navigationItem.rightBarButtonItem = UIBarButtonItem(
                barButtonSystemItem: .done, target: self, action: #selector(self.closePicker))
            let nav = UINavigationController(rootViewController: picker)
            nav.isModalInPresentation = true // close with Done, so the page always hears back
            presenter.present(nav, animated: true)
        }
    }

    @objc private func closePicker() {
        guard let presenter = bridge?.viewController else {
            finishPicker()
            return
        }
        presenter.dismiss(animated: true) { [weak self] in
            self?.finishPicker()
        }
    }

    private func finishPicker() {
        let sources = connectAllSources()
        pickerCall?.resolve(["sources": sources])
        pickerCall = nil
        notifyListeners("sourcesChanged", data: ["sources": sources])
    }

    // MARK: - CoreMIDI setup

    /// Creates the MIDI client and input port the first time they are needed. Main queue only.
    private func startIfNeeded() -> OSStatus {
        if started { return noErr }

        var status = MIDIClientCreateWithBlock("One Path Away" as CFString, &client) { [weak self] notification in
            switch notification.pointee.messageID {
            case .msgSetupChanged, .msgObjectAdded, .msgObjectRemoved:
                DispatchQueue.main.async { self?.scheduleRefresh() }
            default:
                break
            }
        }
        guard status == noErr else { return status }

        status = MIDIInputPortCreateWithProtocol(
            client, "One Path Away Input" as CFString, ._1_0, &inputPort
        ) { [weak self] eventList, sourceRefCon in
            self?.handle(eventList, sourceRefCon)
        }
        guard status == noErr else { return status }

        // Network MIDI (a Mac sending MIDI over Wi-Fi) is left off, so the app never asks for
        // Local Network permission. To turn it on, add NSLocalNetworkUsageDescription to Info.plist and:
        //   MIDINetworkSession.default().isEnabled = true
        //   MIDINetworkSession.default().connectionPolicy = .anyone
        // Any network session that is already on is still picked up by connectAllSources().

        started = true
        return noErr
    }

    /// Several setup notifications arrive together when a keyboard connects; handle them once.
    private func scheduleRefresh() {
        if refreshPending { return }
        refreshPending = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { [weak self] in
            guard let self = self else { return }
            self.refreshPending = false
            self.notifyListeners("sourcesChanged", data: ["sources": self.connectAllSources()])
        }
    }

    /// Connects the input port to every MIDI source the iPhone can see, once each,
    /// and returns them as [{ id, name }]. Main queue only.
    private func connectAllSources() -> [[String: Any]] {
        guard started else { return [] }
        var list: [[String: Any]] = []
        let count = MIDIGetNumberOfSources()
        for index in 0..<count {
            let source = MIDIGetSource(index)
            if source == 0 { continue }

            var offline: Int32 = 0
            MIDIObjectGetIntegerProperty(source, kMIDIPropertyOffline, &offline)
            if offline != 0 { continue }

            var uniqueID: MIDIUniqueID = 0
            MIDIObjectGetIntegerProperty(source, kMIDIPropertyUniqueID, &uniqueID)

            // Disconnect first so a source is never connected twice (which would double every note).
            MIDIPortDisconnectSource(inputPort, source)
            let refCon = UnsafeMutableRawPointer(bitPattern: Int(uniqueID))
            MIDIPortConnectSource(inputPort, source, refCon)

            list.append(["id": String(uniqueID), "name": displayName(of: source)])
        }
        return list
    }

    private func displayName(of object: MIDIObjectRef) -> String {
        var name: Unmanaged<CFString>?
        if MIDIObjectGetStringProperty(object, kMIDIPropertyDisplayName, &name) == noErr,
           let value = name?.takeRetainedValue() {
            return value as String
        }
        if MIDIObjectGetStringProperty(object, kMIDIPropertyName, &name) == noErr,
           let value = name?.takeRetainedValue() {
            return value as String
        }
        return "MIDI keyboard"
    }

    // MARK: - Incoming notes

    /// Called on a CoreMIDI thread. Reads MIDI 1.0 channel messages out of the Universal MIDI Packets
    /// and passes note on, note off and controller changes (the sustain pedal is controller 64) to the page.
    private func handle(_ eventList: UnsafePointer<MIDIEventList>, _ sourceRefCon: UnsafeMutableRawPointer?) {
        let sourceId = String(Int32(truncatingIfNeeded: sourceRefCon.map { Int(bitPattern: $0) } ?? 0))
        var messages: [[Int]] = []

        for packet in eventList.unsafeSequence() {
            let wordCount = Int(packet.pointee.wordCount)
            var words = packet.pointee.words
            withUnsafeBytes(of: &words) { raw in
                let w = raw.bindMemory(to: UInt32.self)
                var i = 0
                while i < wordCount && i < w.count {
                    let word = w[i]
                    let type = word >> 28
                    if type == 0x2 { // MIDI 1.0 channel voice message
                        let status = Int((word >> 16) & 0xFF)
                        let data1 = Int((word >> 8) & 0x7F)
                        let data2 = Int(word & 0x7F)
                        let command = status & 0xF0
                        if command == 0x80 || command == 0x90 || command == 0xB0 {
                            messages.append([status, data1, data2])
                        }
                    }
                    i += MidiPlugin.wordsInPacket(type: type)
                }
            }
        }

        if messages.isEmpty { return }
        DispatchQueue.main.async { [weak self] in
            for data in messages {
                self?.notifyListeners("midiMessage", data: ["sourceId": sourceId, "data": data])
            }
        }
    }

    /// How many 32-bit words a Universal MIDI Packet of this type uses.
    private static func wordsInPacket(type: UInt32) -> Int {
        switch type {
        case 0x0, 0x1, 0x2, 0x6, 0x7: return 1
        case 0x3, 0x4, 0x8, 0x9, 0xA: return 2
        case 0xB, 0xC: return 3
        default: return 4
        }
    }
}
