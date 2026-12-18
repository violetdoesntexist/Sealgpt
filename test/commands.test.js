const assert = require('node:assert/strict');
const test = require('node:test');

test('all slash command modules expose data and execute', () => {
    const commands = [
        require('../commands/fun/gif'),
        require('../commands/fun/givefish'),
        require('../commands/fun/hug'),
        require('../commands/fun/randomSealSpecies'),
        require('../commands/utility/info'),
        require('../commands/utility/ping'),
    ];

    for (const command of commands) {
        assert.equal(typeof command.data?.name, 'string');
        assert.equal(typeof command.execute, 'function');
    }
});
