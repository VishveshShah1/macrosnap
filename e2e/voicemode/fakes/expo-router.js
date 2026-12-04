const W = require('./world');
module.exports = { router: { push: (h) => W.pushes.push(h), replace: (h) => W.pushes.push('replace:' + h) } };
