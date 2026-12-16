// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CapacitorStore",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "CapacitorStore",
            targets: ["StorePlugin"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "../../ios/App/CapApp-SPM/symlinks/capacitor-ios")
    ],
    targets: [
        .target(
            name: "StorePlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios")
            ],
            path: "ios/Sources/StorePlugin",
            linkerSettings: [
                .linkedFramework("StoreKit")
            ])
    ]
)
