import { isBuilder } from '../isBuilder';

/**
 * Makes document.URL read as the given address for one test.
 * @param {string} address The page address to report.
 */
function setPageAddress(address) {
    jest.spyOn(Document.prototype, 'URL', 'get').mockReturnValue(address);
}

describe('isBuilder', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it.each([
        'https://example.my.site.com/s/sitepreview/page',
        'https://example.my.site.com/livepreview/page',
        'https://example.my.site.com/live-preview/page',
        'https://example.live.siteforce.com/s/',
        'https://example.builder.salesforce-experience.com/s/',
        'http://localhost:3000/?.ldpServerUrl=1'
    ])('is true in Builder, preview or the local dev server: %s', (address) => {
        setPageAddress(address);
        expect(isBuilder()).toBe(true);
    });

    it('is false on a published site', () => {
        setPageAddress('https://example.my.site.com/store/product/widget');
        expect(isBuilder()).toBe(false);
    });
});
