require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name = 'CapacitorMidi'
  s.version = package['version']
  s.summary = package['description']
  s.license = package['license']
  s.homepage = 'https://github.com/bsylvester-coder/onepathawayapp'
  s.author = package['author']
  s.source = { :git => 'https://github.com/bsylvester-coder/onepathawayapp.git', :tag => s.version.to_s }
  s.source_files = 'ios/Sources/**/*.{swift,h,m}'
  s.ios.deployment_target = '16.0'
  s.frameworks = 'CoreMIDI', 'CoreAudioKit'
  s.dependency 'Capacitor'
  s.swift_version = '5.1'
end
