import { createElement } from 'lwc';
import JsonOutput from 'c/jsonOutput';
import { platformApis } from '../platformApis';

const publishedSiteAddress = 'https://example.my.site.com/store/';
const builderAddress = 'https://example.builder.salesforce-experience.com/s/';

/**
 * Puts a JSON Output on the page with the given public properties, as Builder
 * would after resolving its expression.
 * @param {object} properties Values for data, consoleLabel, labelColor, printToPage and logPlatformApis.
 * @param {string} pageAddress The address the component sees, which decides whether it is in Builder.
 * @returns {HTMLElement} The component.
 */
function addJsonOutput(properties, pageAddress = publishedSiteAddress) {
    jest.spyOn(Document.prototype, 'URL', 'get').mockReturnValue(pageAddress);
    const element = createElement('c-json-output', { is: JsonOutput });
    Object.assign(element, properties);
    document.body.appendChild(element);
    return element;
}

/**
 * The text the component printed on the page, or null when it printed none.
 * @param {HTMLElement} element The component.
 * @returns {string|null} The output box's text.
 */
function printedOutput(element) {
    const outputBox = element.shadowRoot.querySelector('pre.output');
    return outputBox ? outputBox.textContent : null;
}

describe('c-json-output', () => {
    let consoleLog;

    beforeEach(() => {
        consoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.restoreAllMocks();
    });

    it('shows its placeholder in Builder', () => {
        const element = addJsonOutput({ data: '{!Item}' }, builderAddress);
        expect(element.shadowRoot.textContent).toContain('JSON Output');
        expect(element.shadowRoot.textContent).toContain('Data debugger');
    });

    it('shows no placeholder on a published site', () => {
        const element = addJsonOutput({ data: 'value' });
        expect(element.shadowRoot.textContent).not.toContain('Data debugger');
    });

    it('logs the value with its label in the label colour', () => {
        const value = { name: 'Widget' };
        addJsonOutput({
            data: value,
            consoleLabel: 'Product',
            labelColor: 'red'
        });
        expect(consoleLog).toHaveBeenCalledWith(
            '%c Product',
            'color: red',
            value
        );
    });

    it('logs the label in the inherited colour when none is set', () => {
        addJsonOutput({ data: 1, consoleLabel: 'Count' });
        expect(consoleLog).toHaveBeenCalledWith(
            '%c Count',
            'color: inherit',
            1
        );
    });

    it('prints nothing on the page unless asked', () => {
        const element = addJsonOutput({ data: { name: 'Widget' } });
        expect(printedOutput(element)).toBeNull();
    });

    it('prints an object as indented JSON', () => {
        const element = addJsonOutput({
            data: { name: 'Widget', sizes: [1, 2] },
            printToPage: true
        });
        expect(printedOutput(element)).toBe(
            JSON.stringify({ name: 'Widget', sizes: [1, 2] }, null, 2)
        );
    });

    it('prints a string as it is, without quotes', () => {
        const element = addJsonOutput({ data: '{!Item}', printToPage: true });
        expect(printedOutput(element)).toBe('{!Item}');
    });

    it('marks a circular reference instead of failing', () => {
        const value = { name: 'Cart' };
        value.self = value;
        const element = addJsonOutput({ data: value, printToPage: true });
        expect(printedOutput(element)).toContain('"self": "[Circular]"');
    });

    it('keeps an unresolved value visible', () => {
        const element = addJsonOutput({ data: undefined, printToPage: true });
        expect(printedOutput(element)).toBe('undefined');
    });

    it('logs every platform module when asked', () => {
        addJsonOutput({ data: 1, logPlatformApis: true, labelColor: 'blue' });
        for (const moduleName of Object.keys(platformApis)) {
            expect(consoleLog).toHaveBeenCalledWith(
                `%c ${moduleName}:`,
                'color: blue',
                platformApis[moduleName]
            );
        }
    });

    it('logs no platform modules by default', () => {
        addJsonOutput({ data: 1 });
        const moduleLines = consoleLog.mock.calls.filter(([firstArgument]) =>
            firstArgument.endsWith(':')
        );
        expect(moduleLines).toHaveLength(0);
    });
});
