import { captureSystemContext } from './server/context.js';
import os from 'os';

console.log('--- System Info Check ---');
console.log('OS Platform:', os.platform());
console.log('OS Release:', os.release());
console.log('OS Type:', os.type());

console.log('\n--- Capturing Context ---');
try {
    const context = await captureSystemContext();

    console.log('\n[System]');
    console.log(JSON.stringify(context.system, null, 2));

    console.log('\n[Performance]');
    console.log(JSON.stringify(context.performance, null, 2));

    console.log('\n[Health]');
    console.log(JSON.stringify(context.health, null, 2));

} catch (error) {
    console.error('Error:', error);
}
