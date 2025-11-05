self.addEventListener('push', function (event) {
    const data = event.data.json();
    console.log('Notification Received:', data);

    if (data.type === 'ESLIP_DOWNLOAD') {
        emitEvent('eslip_download', data)
    }

});

function emitEvent(eventType, data) {
    self.clients.matchAll({ includeUncontrolled: true }).then(clients => {
        clients.forEach(client => {
            client.postMessage({
                type: eventType,
                payload: { message: data }
            });
        });
    });
}