function loadTrackingScript() {
    const script = document.createElement('script');
    script.src = `https://cdn.boldreports.com/website/js/tracking.js?v=${Date.now()}`;
    script.async = true;
    document.head.appendChild(script);
}

loadTrackingScript();

function onToolbarRendering() {
    if (isExternalParameter(this.element[0].baseURI)) {
        this.model.toolbarSettings.toolbars = ej.ReportViewer.Toolbars.All & ~ej.ReportViewer.Toolbars.Vertical
    }
    if (this.element[0].baseURI.lastIndexOf('powerpoint-report') != -1) {
        this.model.exportSettings.exportOptions = ej.ReportViewer.ExportOptions.PPT
    }
    this.model.toolbarSettings.items = ej.ReportViewer.ToolbarItems.All & ~ej.ReportViewer.ToolbarItems.Find;
    this.model.toolbarSettings.customGroups = [{
        items: [{
            type: 'Default',
            cssClass: "e-icon e-edit e-reportviewer-icon ej-webicon CustomGroup",
            prefixIcon: "e-viewer-icons edit",
            id: "edit-report",
            // Need to add the proper header and content once, the tool tip issue resolved.
            tooltip: {
                header: 'Edit Report',
                content: 'Edit this report in designer'
            }
        }],
        // Need to remove the css (e-reportviewer-toolbarcontainer ul.e-ul:nth-child(4)) once the group index issue resolved
        cssClass: "e-show"
    }]
}

function isExternalParameter(pathOrUrl) {
    const specialReports = [
        'external-parameter-report',
        'multi-language-report'
    ];
    pathOrUrl = pathOrUrl.toString();
    return specialReports.some(report => pathOrUrl.indexOf(report) !== -1);
}

let destroyReport = true;

function onExportItemClick() {
    destroyReport = false;
}

function onToolBarItemClick(args) {
    if (args.value === 'edit-report') {
        let reportPath = this.element[0].baseURI.lastIndexOf('external-parameter-report') !== -1 ? 'external-parameter-report' : this.element[0].baseURI.lastIndexOf('parameter-customization') !== -1 ? 'parameter-customization' : args.model.reportPath;
        let ReportDesignerPath = reportPath.indexOf('.rdlc') !== -1 ? 'report-designer/rdlc' : 'report-designer';
        window.open(location.origin + getBasePath() + ReportDesignerPath + '?report-name=' + reportPath, location.pathname.indexOf('Preview') === -1 ? '_blank' : '_self')
    }
}

window.addEventListener("beforeunload", function () {
    if (destroyReport) {
        destroyReportControls();
    } else {
        destroyReport = true;
    }
});

function destroyReportControls() {
    let reportViewerElement = document.querySelector('.e-reportviewer.e-js');
    if (reportViewerElement) $(reportViewerElement).data('boldReportViewer')._ajaxCallMethod("ClearCache", "_clearCurrentServerCache", false);
}

// Framework selector (.brs-nav-link): landing page of a framework (slug '' = ASP.NET Core).
function getHref(slug, loc) {
    loc = loc || window.location;
    const isLive = (loc.hostname || '').indexOf('boldreports.com') !== -1;
    return (isLive ? '/home/' : '/') + (slug ? slug + '.html' : '');
}

// Same report page in another framework when hosted with framework prefixes; otherwise the landing page.
function computeFrameworkHref(slug, loc) {
    loc = loc || window.location;
    const prefixes = { '': 'aspnet-core/', blazor: 'blazor/', angular: 'angular/#/', react: 'react/#/', javascript: 'javascript/#/' };
    const pathname = loc.pathname || '';
    const hosted = (loc.hostname || '').indexOf('boldreports.com') !== -1 ||
        /^\/(aspnet-core|blazor|angular|react|javascript)(\/|$)/i.test(pathname);
    const source = (loc.hash || '').replace(/^#\/?/, '') + ' ' + pathname + (loc.search || '');
    const match = source.match(/(report-viewer|report-designer|report-writer)(\/[^?#\s]*)?(\?[^#\s]*)?/);
    if (!hosted || !match || !prefixes.hasOwnProperty(slug)) {
        return getHref(slug, loc);
    }
    const path = (match[1] + (match[2] || '')).replace(/\/+$/, '') + '/';
    const query = match[3] || '';
    if (path.indexOf('report-writer') === 0 && /^(angular|react|javascript)$/.test(slug)) {
        return getHref(slug, loc);
    }
    // JavaScript serves its report designer as a separate page, not a #/ route.
    if (slug === 'javascript' && path.indexOf('report-designer') === 0) {
        return '/javascript/' + path + query;
    }
    return '/' + prefixes[slug] + path + query;
}

// ASP.NET Core pages are full page loads, so setting the hrefs once per load keeps them current.
function updateFrameworkNavLinks() {
    document.querySelectorAll('.brs-nav-link[data-platform]:not(.is-active)').forEach(function (link) {
        link.setAttribute('href', computeFrameworkHref(link.getAttribute('data-platform')));
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateFrameworkNavLinks);
} else {
    updateFrameworkNavLinks();
}