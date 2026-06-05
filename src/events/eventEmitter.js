const EventEmitter = require('events');

class ValidationEventEmitter extends EventEmitter {
  emitValidation(action, payload) {
    this.emit(`validate:${action}`, payload);
  }

  onValidation(action, callback) {
    this.on(`validate:${action}`, callback);
  }
}

module.exports = new ValidationEventEmitter();
