import { LightningElement, api } from 'lwc';
import { isBuilder } from './isBuilder';
import { platformApis } from './platformApis';

export default class JsonOutput extends LightningElement {
    @api data;
    @api consoleLabel;
    @api labelColor;
    @api printToPage;
    @api logPlatformApis;

    isBuilderPreview = isBuilder();

    get labelStyle() {
        return 'color: ' + (this.labelColor || 'inherit');
    }

    connectedCallback() {
        if (!this.logPlatformApis) {
            return;
        }
        Object.entries(platformApis).forEach(([name, module]) => {
            console.log('%c ' + name + ':', this.labelStyle, module);
        });
    }

    get output() {
        console.log('%c ' + this.consoleLabel, this.labelStyle, this.data);
        return this.printToPage ? stringify(this.data) : '';
    }
}

// Pretty JSON for the page; tolerates circular references and non-JSON values.
// JSON.stringify returns undefined (it doesn't throw) for undefined, functions
// and symbols, so fall back to String() to keep an unresolved value visible.
function stringify(value) {
    if (typeof value === 'string') {
        return value;
    }
    const seen = new WeakSet();
    try {
        return (
            JSON.stringify(
                value,
                (key, val) => {
                    if (typeof val === 'object' && val !== null) {
                        if (seen.has(val)) {
                            return '[Circular]';
                        }
                        seen.add(val);
                    }
                    return val;
                },
                2
            ) ?? String(value)
        );
    } catch {
        return String(value);
    }
}
