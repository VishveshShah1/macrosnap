// Outside React, the store hook just reads the current snapshot.
exports.useSyncExternalStore = (_subscribe, getSnapshot) => getSnapshot();
