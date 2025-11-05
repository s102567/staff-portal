import { webPushSubscribeApi } from "@services/WebPushService/WebPushService";
// import { env } from "../env";

const SERVICE_WORKER_NAME = "/staff/service-worker.js";

export const subscribeNotification = async (publicKey: string) => {
    const notificationPermission = await Notification.requestPermission();
    console.log("Notification Permission:", notificationPermission);

    if (notificationPermission === "granted") {
        // const publicKey = env.WEBPUSH_PUBLIC_KEY;

        const registration = await navigator.serviceWorker.register(SERVICE_WORKER_NAME)
        const subscription = await registration?.pushManager.getSubscription();
        if (subscription) {
            await subscription.unsubscribe(); // unsubscribe before new subscribe
        }

        if (registration.active) {
            pushManagerSubscribe(registration, publicKey);
        } else {
            registration.addEventListener("updatefound", async () => {
                const newWorker = registration.installing;
                newWorker?.addEventListener("statechange", async () => {
                    if (newWorker.state === "activated") {
                        pushManagerSubscribe(registration, publicKey);
                    }
                });
            });
        }

    }
}

export const unsubscribeNotification = async () => {
    const registration = await navigator.serviceWorker.register(SERVICE_WORKER_NAME)
    const subscription = await registration?.pushManager.getSubscription();
    if (subscription) {
        await subscription.unsubscribe();
    }
}

const pushManagerSubscribe = async (registration: ServiceWorkerRegistration, publicKey: string) => {
    const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlB64ToUint8Array(publicKey),
    }).catch((error) => {
        console.log("subscription error:", error)
    });
    
    console.log("subscription:", subscription);
    if (subscription) {
        await webPushSubscribeApi(subscription);
    }
}

const urlB64ToUint8Array = (base64String: string) => {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
        .replace(/\-/g, "+")
        .replace(/_/g, "/");
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}