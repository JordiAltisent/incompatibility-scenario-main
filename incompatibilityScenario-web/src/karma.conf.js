// Reuse the standard EUI Karma configuration.
const karmaConfig = require('@eui/tools/karma/karma.conf');

module.exports = function (config) {
    // Delegate to the shared config builder.
    config.set(
        karmaConfig.get(config)
    );
}
