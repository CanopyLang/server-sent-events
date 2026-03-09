// Canopy SSE FFI — EventSource lifecycle management
//
// Imported in Sse module via:
//   foreign import javascript "external/sse.js" as SseFFI


// ============================================================================
// CONNECTION MANAGEMENT
// ============================================================================


/**
 * Open an EventSource connection.
 * Returns a Task that succeeds with a connection handle.
 * The handle is an opaque JS object with {es, url, listeners, closed}.
 *
 * @canopy-type String -> Bool -> (Json.Decode.Value -> a) -> b
 * @name connect
 */
var connect = F3(function(url, withCredentials, sendToSelf) {
	return _Scheduler_binding(function(callback) {
		try {
			var es = new EventSource(url, {
				withCredentials: withCredentials
			});

			var handle = {
				es: es,
				url: url,
				listeners: {},
				closed: false
			};

			es.onopen = function() {
				_Scheduler_rawSpawn(sendToSelf(
					_Json_wrap({ $: 'Open' })
				));
			};

			es.onmessage = function(event) {
				_Scheduler_rawSpawn(sendToSelf(
					_Json_wrap({
						$: 'Message',
						a: event.data || '',
						b: '',
						c: event.lastEventId || ''
					})
				));
			};

			es.onerror = function() {
				var state = es.readyState;
				if (state === 2) {
					_Scheduler_rawSpawn(sendToSelf(
						_Json_wrap({ $: 'Closed' })
					));
				} else {
					_Scheduler_rawSpawn(sendToSelf(
						_Json_wrap({ $: 'Error', a: 'connection error' })
					));
				}
			};

			callback(_Scheduler_succeed(handle));
		} catch (e) {
			callback(_Scheduler_succeed(null));
		}
	});
});


/**
 * Add a named event listener to an EventSource.
 * Returns a Task that succeeds with ().
 *
 * @canopy-type a -> String -> (Json.Decode.Value -> b) -> Task Never ()
 * @name addNamedListener
 */
var addNamedListener = F3(function(handle, eventName, sendToSelf) {
	return _Scheduler_binding(function(callback) {
		try {
			if (handle && handle.es && !handle.closed) {
				// Remove existing listener for this event name if any
				if (handle.listeners[eventName]) {
					handle.es.removeEventListener(eventName, handle.listeners[eventName]);
				}

				var listener = function(event) {
					_Scheduler_rawSpawn(sendToSelf(
						_Json_wrap({
							$: 'NamedMessage',
							a: event.data || '',
							b: eventName,
							c: event.lastEventId || ''
						})
					));
				};

				handle.listeners[eventName] = listener;
				handle.es.addEventListener(eventName, listener);
			}
		} catch (e) {
			// Ignore listener errors
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});


/**
 * Remove a named event listener from an EventSource.
 * Returns a Task that succeeds with ().
 *
 * @canopy-type a -> String -> Task Never ()
 * @name removeNamedListener
 */
var removeNamedListener = F2(function(handle, eventName) {
	return _Scheduler_binding(function(callback) {
		try {
			if (handle && handle.es && handle.listeners[eventName]) {
				handle.es.removeEventListener(eventName, handle.listeners[eventName]);
				delete handle.listeners[eventName];
			}
		} catch (e) {
			// Ignore removal errors
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});


/**
 * Close an EventSource connection and clean up all resources.
 * Returns a Task that succeeds with ().
 *
 * @canopy-type a -> Task Never ()
 * @name closeConnection
 */
var closeConnection = function(handle) {
	return _Scheduler_binding(function(callback) {
		try {
			if (handle) {
				handle.closed = true;
				if (handle.es) {
					// Remove all named listeners
					for (var name in handle.listeners) {
						handle.es.removeEventListener(name, handle.listeners[name]);
					}
					handle.listeners = {};
					handle.es.onopen = null;
					handle.es.onmessage = null;
					handle.es.onerror = null;
					try { handle.es.close(); } catch(e) {}
				}
			}
		} catch (e) {
			// Ignore cleanup errors
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
};


/**
 * Get the readyState of an EventSource.
 * Returns 0 (CONNECTING), 1 (OPEN), or 2 (CLOSED).
 *
 * @canopy-type a -> Task Never Int
 * @name getReadyState
 */
var getReadyState = function(handle) {
	return _Scheduler_binding(function(callback) {
		var state = 2;
		try {
			if (handle && handle.es) {
				state = handle.es.readyState;
			}
		} catch (e) {
			// Default to closed
		}
		callback(_Scheduler_succeed(state));
	});
};


/**
 * Decode a self-message event value.
 *
 * @canopy-type Json.Decode.Decoder msg -> Json.Decode.Value -> Maybe msg
 * @name decodeSelfMsg
 */
var decodeSelfMsg = F2(function(decoder, value) {
	var result = _Json_runHelp(decoder, value);
	return _Result_isOk(result) ? _Maybe_Just(result.a) : _Maybe_Nothing;
});
