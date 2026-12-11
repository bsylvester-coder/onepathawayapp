// One Path Away: MIDI bridge for the iPhone app.
//
// The iPhone web view has no Web MIDI. When the page runs inside the One Path Away app, this file
// gives the page a stand-in navigator.requestMIDIAccess() that is fed by the native CoreMIDI plugin.
// Discovery Mode's existing code (requestMIDIAccess, access.inputs, input.onmidimessage, e.data,
// access.onstatechange) then works with no changes. In a normal browser this file does nothing.
//
// "Connect MIDI keyboard": if no keyboard is plugged in yet, it opens Apple's Bluetooth MIDI screen,
// where Bluetooth keyboards can be paired. USB keyboards connect on their own.
(function () {
  var cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
  if (window.__opaMidiBridge) return; // the live site and the app's own copy may both load it
  window.__opaMidiBridge = true;
  var Midi = (cap.Plugins && cap.Plugins.Midi) || (cap.registerPlugin && cap.registerPlugin('Midi'));
  if (!Midi) return;

  var inputs = new Map();
  var access = { inputs: inputs, outputs: new Map(), sysexEnabled: false, onstatechange: null };

  function setInputs(sources) {
    var seen = {};
    (sources || []).forEach(function (s) {
      seen[s.id] = true;
      if (!inputs.has(s.id)) {
        inputs.set(s.id, { id: s.id, name: s.name, manufacturer: '', type: 'input', state: 'connected', connection: 'open', onmidimessage: null });
      } else {
        inputs.get(s.id).name = s.name;
      }
    });
    Array.from(inputs.keys()).forEach(function (id) { if (!seen[id]) inputs.delete(id); });
  }

  function stateChanged() {
    if (typeof access.onstatechange === 'function') {
      try { access.onstatechange({ port: null }); } catch (err) { console.error(err); }
    }
  }

  Midi.addListener('midiMessage', function (ev) {
    var input = inputs.get(ev.sourceId);
    if (!input) {
      // A message from a source the page has not seen yet: add it so nothing is lost.
      input = { id: ev.sourceId, name: 'MIDI keyboard', manufacturer: '', type: 'input', state: 'connected', connection: 'open', onmidimessage: null };
      inputs.set(ev.sourceId, input);
    }
    if (typeof input.onmidimessage === 'function') {
      input.onmidimessage({ data: Uint8Array.from(ev.data), timeStamp: performance.now(), target: input });
    }
  });

  Midi.addListener('sourcesChanged', function (ev) {
    setInputs(ev.sources);
    stateChanged();
  });

  navigator.requestMIDIAccess = function () {
    return Midi.listSources().then(function (res) {
      setInputs(res.sources);
      if (inputs.size) return access;
      // Nothing plugged in: offer Bluetooth pairing. The page hears back when Done is tapped.
      return Midi.showBluetoothPicker().then(function (after) {
        setInputs(after.sources);
        return access;
      });
    });
  };

  // Plain words for the app: Web MIDI browsers are not the point here.
  function fixText() {
    var s = document.getElementById('midiStatus');
    if (s && /Chrome or Edge/.test(s.textContent)) {
      s.textContent = 'Tap keys to add or remove notes, or connect a USB or Bluetooth MIDI keyboard.';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fixText);
  else fixText();

  // Start listening right away so a keyboard that is already plugged in is ready.
  Midi.listSources().then(function (res) { setInputs(res.sources); }).catch(function () {});
})();
