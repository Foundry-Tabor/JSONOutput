// True inside Experience Builder, site preview or the local dev server, where the
// component shows its placeholder instead of output.
export const isBuilder = () => {
    const url = document.URL;
    return (
        url.indexOf('sitepreview') > 0 ||
        url.indexOf('livepreview') > 0 ||
        url.indexOf('live-preview') > 0 ||
        /\.live\./.test(url) ||
        url.indexOf('.builder.') > 0 ||
        url.indexOf('.ldpServerUrl') > 0 // Local Dev Server
    );
};
