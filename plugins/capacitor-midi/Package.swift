// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CapacitorMidi",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "CapacitorMidi",
            targets: ["MidiPlugin"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "../../ios/App/CapApp-SPM/symlinks/capacitor-ios")
    ],
    targets: [
        .target(
            name: "MidiPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios")
            ],
            path: "ios/Sources/MidiPlugin",
            linkerSettings: [
                .linkedFramework("CoreMIDI"),
                .linkedFramework("CoreAudioKit")
            ])
    ]
)
