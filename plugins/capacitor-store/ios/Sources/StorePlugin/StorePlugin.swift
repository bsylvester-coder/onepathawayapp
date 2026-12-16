import Foundation
import UIKit
import StoreKit
import Capacitor

/// One Path Away subscription plugin, built on Apple's StoreKit 2.
///
/// Durham Music Academy students sign in and never see a price. Everyone else can subscribe here.
/// The products (price, length, free trial) are set up by the academy in App Store Connect; the page
/// passes their product IDs in, so nothing about price lives in this file.
///
/// JavaScript side (window.Capacitor.Plugins.Store):
///   products({ ids })   -> { products: [{ id, title, description, price, period, trial?, introPrice?, introPeriod?, introCount?, introUpFront? }] }
///   purchase({ id })    -> { status: "purchased" | "pending" | "cancelled", active, productId?, expires? }
///   restore()           -> { active, productId?, expires? }   syncs with the App Store first
///   status()            -> { active, productId?, expires? }   from the device, no sign-in prompt
///   manage()            -> opens Apple's Manage Subscriptions sheet
/// Events:
///   "statusChanged"     { active, productId?, expires? }   a renewal, refund, Ask to Buy approval and so on
@objc(StorePlugin)
public class StorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StorePlugin"
    public let jsName = "Store"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "products", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "manage", returnType: CAPPluginReturnPromise)
    ]

    private var updates: Task<Void, Never>?
    private var known: [String: Product] = [:]

    override public func load() {
        // Keep listening for renewals, refunds and purchases approved later (Ask to Buy).
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let t) = result { await t.finish() }
                guard let self = self else { return }
                let s = await self.currentStatus()
                self.notifyListeners("statusChanged", data: s)
            }
        }
    }

    deinit { updates?.cancel() }

    // MARK: - Methods called from the page

    @objc func products(_ call: CAPPluginCall) {
        let ids = (call.getArray("ids", String.self) ?? []).filter { !$0.isEmpty }
        Task {
            do {
                let list = try await Product.products(for: Set(ids))
                for p in list { known[p.id] = p }
                // Keep the page's order.
                let sorted = list.sorted { (ids.firstIndex(of: $0.id) ?? 0) < (ids.firstIndex(of: $1.id) ?? 0) }
                var out: [[String: Any]] = []
                for p in sorted { out.append(await describe(p)) }
                call.resolve(["products": out])
            } catch {
                call.reject("The App Store couldn't be reached. \(error.localizedDescription)")
            }
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), !id.isEmpty else { call.reject("No product"); return }
        Task {
            do {
                var product = known[id]
                if product == nil { product = try await Product.products(for: [id]).first }
                guard let p = product else { call.reject("That subscription isn't available right now."); return }
                let result: Product.PurchaseResult
                if #available(iOS 17.0, *), let scene = await activeScene() {
                    result = try await p.purchase(confirmIn: scene)
                } else {
                    result = try await p.purchase()
                }
                switch result {
                case .success(let verification):
                    guard case .verified(let t) = verification else { call.reject("Apple couldn't confirm this purchase."); return }
                    await t.finish()
                    var s = await currentStatus(); s["status"] = "purchased"
                    call.resolve(s)
                case .pending:
                    var s = await currentStatus(); s["status"] = "pending"
                    call.resolve(s)
                case .userCancelled:
                    var s = await currentStatus(); s["status"] = "cancelled"
                    call.resolve(s)
                @unknown default:
                    var s = await currentStatus(); s["status"] = "cancelled"
                    call.resolve(s)
                }
            } catch {
                call.reject("The purchase didn't go through. \(error.localizedDescription)")
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task {
            do { try await AppStore.sync() } catch {
                // The person may have cancelled the App Store sign-in; still report what the device has.
            }
            call.resolve(await currentStatus())
        }
    }

    @objc func status(_ call: CAPPluginCall) {
        Task { call.resolve(await currentStatus()) }
    }

    @objc func manage(_ call: CAPPluginCall) {
        Task {
            guard let scene = await activeScene() else { call.reject("No window"); return }
            do { try await AppStore.showManageSubscriptions(in: scene); call.resolve() }
            catch { call.reject(error.localizedDescription) }
        }
    }

    // MARK: - Helpers

    /// Active when the device holds a verified, unrevoked auto-renewable subscription that hasn't expired.
    private func currentStatus() async -> [String: Any] {
        var best: Transaction?
        for await result in Transaction.currentEntitlements {
            guard case .verified(let t) = result else { continue }
            if t.productType != .autoRenewable || t.revocationDate != nil { continue }
            if let e = t.expirationDate, e < Date() { continue }
            if best == nil || (t.expirationDate ?? .distantFuture) > (best!.expirationDate ?? .distantFuture) { best = t }
        }
        guard let t = best else { return ["active": false] }
        var s: [String: Any] = ["active": true, "productId": t.productID]
        if let e = t.expirationDate { s["expires"] = ISO8601DateFormatter().string(from: e) }
        return s
    }

    private func describe(_ p: Product) async -> [String: Any] {
        var d: [String: Any] = ["id": p.id, "title": p.displayName, "description": p.description, "price": p.displayPrice]
        if let sub = p.subscription {
            d["period"] = periodText(sub.subscriptionPeriod)
            // An introductory offer (a free trial, or a lower first price) shows only to people who can still get it.
            if let offer = sub.introductoryOffer, await sub.isEligibleForIntroOffer {
                switch offer.paymentMode {
                case .freeTrial:
                    d["trial"] = periodText(offer.period)
                case .payAsYouGo:
                    // e.g. $9.99 for the first month: periodCount periods of offer.period, each at displayPrice.
                    d["introPrice"] = offer.displayPrice
                    d["introPeriod"] = periodText(offer.period)
                    d["introCount"] = offer.periodCount
                case .payUpFront:
                    d["introPrice"] = offer.displayPrice
                    d["introUpFront"] = periodText(offer.period)
                default:
                    break
                }
            }
        }
        return d
    }

    private func periodText(_ p: Product.SubscriptionPeriod) -> String {
        let n = p.value
        let unit: String
        switch p.unit {
        case .day: unit = n == 1 ? "day" : "days"
        case .week: unit = n == 1 ? "week" : "weeks"
        case .month: unit = n == 1 ? "month" : "months"
        case .year: unit = n == 1 ? "year" : "years"
        @unknown default: unit = "period"
        }
        if n == 1 { return unit }
        if p.unit == .day && n == 7 { return "week" }
        return "\(n) \(unit)"
    }

    @MainActor private func activeScene() -> UIWindowScene? {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        return scenes.first { $0.activationState == .foregroundActive } ?? scenes.first
    }
}
