import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { useState } from 'react';

export default function PremiumSub() {
    const [success, setSuccess] = useState(false);

    // Note: For subscriptions, client-id must be replaced with the user's actual PayPal Client ID.
    // vault=true and intent=subscription are required.
    const initialOptions = {
        "clientId": "test", // generic test sandbox
        "vault": "true",
        "intent": "subscription",
        "components": "buttons",
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8 text-center pt-12 animate-in fade-in duration-500">
            <header>
                <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600">Deepwork Quest Premium</h2>
                <p className="text-xl text-gray-400 mt-4 leading-relaxed">
                    Unlock advanced posture analytics, historical tracking, and comprehensive productivity quests.
                </p>
            </header>

            <div className="glass-panel rounded-3xl p-8 max-w-md mx-auto relative overflow-hidden shadow-[0_20px_60px_-15px_rgba(139,92,246,0.3)]">
                {/* Glow effect */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-purple-500/20 blur-[60px] rounded-full pointer-events-none" />

                <div className="relative z-10 space-y-6">
                    <div className="text-left space-y-4">
                        <ul className="space-y-3">
                            <li className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-sm">✓</div>
                                <span>Unlimited focus sessions</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-sm">✓</div>
                                <span>Advanced posture heatmaps</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-sm">✓</div>
                                <span>Leaderboards & Quests</span>
                            </li>
                        </ul>
                    </div>

                    <div className="pt-6 border-t border-[var(--color-dark-panel-border)]">
                        <div className="flex justify-between items-baseline mb-6">
                            <span className="text-2xl font-semibold">Pro Plan</span>
                            <div className="text-right">
                                <span className="text-3xl font-bold">$9.99</span>
                                <span className="text-gray-400 text-sm">/month</span>
                            </div>
                        </div>
                        <div>
                            {success ? (
                                <div className="bg-green-500/10 border border-green-500/50 rounded-xl p-4 text-green-400 font-semibold animate-in zoom-in">
                                    Subscription Active! Welcome to Pro.
                                </div>
                            ) : (
                                <PayPalScriptProvider options={initialOptions}>
                                    <PayPalButtons
                                        createSubscription={(_data, actions) => {
                                            // Hardcoded plan ID for demo purposes.
                                            // You must create a real Plan ID from the PayPal Developer Dashbord.
                                            return actions.subscription.create({
                                                plan_id: "P-3RX065706M3469222L5IFM4I"
                                            });
                                        }}
                                        onApprove={(data, _actions) => {
                                            console.log("Subscription approved!", data.subscriptionID);
                                            setSuccess(true);
                                            return Promise.resolve();
                                        }}
                                        style={{
                                            shape: "pill",
                                            color: "gold",
                                            layout: "vertical",
                                            label: "subscribe"
                                        }}
                                    />
                                </PayPalScriptProvider>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
