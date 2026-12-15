(function onInit() {
    document.querySelector('.mobile-overlay').classList.add('e-hidden');
    let urlPaths = location.pathname.replace(getBasePath(), '').split('/');
    reportBasePath = urlPaths[0];
    reportRouterPath = urlPaths[1] ? urlPaths[1] : '';
    reportSamples = getReportSampleData().samples;
    bannerData = getReportSampleData().banner;
    reportSampleData = reportSamples.filter(function (sample) {
        return (sample.routerPath === reportRouterPath && sample.basePath === reportBasePath)
    })[0];
    document.querySelector(".splash").classList.add('e-hidden');
    document.querySelector('.ej-body.e-hidden').classList.remove('e-hidden');
    $('#parentTab .brs-tab').on('shown.bs.tab', syncSampleTabs);
    tocSelection();
    updateSampleDetails();
    loadTabContent();
    setReportsHeight();
    updateTab();
    $('#parentTab .brs-tab[data-bs-target="#demo"]').on('shown.bs.tab', resizeReportViewer);
})();

function syncSampleTabs(e) {
    document.querySelectorAll('#parentTab .brs-tab').forEach(function (tab) {
        tab.classList.toggle('is-active', tab === e.target);
    });
}

window.addEventListener('resize', function () {
    setReportsHeight();
    updateTab();
    updateOverlay();
});

function tocSelection() {
    let ele = document.querySelectorAll('.ej-sb-toc-card')[reportSamples.indexOf(reportSampleData)];
    let previousSelected = document.querySelector('.toc-selected');
    if (previousSelected) {
        previousSelected.classList.remove('toc-selected')
    }
    ele.classList.add('toc-selected');
    ele.focus();
}

function loadTabContent() {
    ['#parentTab .brs-tab:first-child', '#childtTab li:first-child a'].forEach(selector => {
        const tabElement = document.querySelector(selector);
        if (tabElement) {
            const tabInstance = new bootstrap.Tab(tabElement);
            tabInstance.show();
        }
    });
    let basePath = reportBasePath.includes("report-viewer") ? "ReportViewer" : reportBasePath.includes("report-designer") ? "ReportDesigner" : "ReportWriter";
    let controllerName = reportRouterPath ? reportSampleData.controllerName : basePath;
    let controllerPath = reportRouterPath ? basePath + '/' + controllerName : controllerName;
    let childaTab = document.getElementById("childTabContainer");
    let cshtml = getResponse(getBasePath() + 'Views/' + controllerName + '/Index.cshtml');
    cshtml = cshtml.replace(/@section (description) {[^}]*}/, '');
    let csharp = getResponse(getBasePath() + 'Controllers/' + controllerPath + 'Controller.cs');
    childaTab.getElementsByClassName('cshtml-header')[0].textContent = 'Index.cshtml';
    childaTab.getElementsByClassName('csharp-header')[0].textContent = controllerName + '.cs';
    childaTab.getElementsByClassName('cshtml-content')[0].innerHTML = Prism.highlight(cshtml, Prism.languages.csharp);
    childaTab.getElementsByClassName('csharp-content')[0].innerHTML = Prism.highlight(csharp, Prism.languages.csharp);
}

function setInnerText(selector, text) {
    document.querySelector(selector).innerText = text;
}

function updateSampleDetails() {
    setInnerText('.brs-sample-head .brs-sample-title', reportSampleData.sampleName);
    setInnerText('.brs-sample-head .brs-sample-desc', reportSampleData.metaData.description);

    //Banner
    setInnerText('.ej-main-body-content .banner-title', bannerData.text);
    setInnerText('.ej-main-body-content .cnt-text-1', bannerData.features[0]);
    setInnerText('.ej-main-body-content .cnt-text-2', bannerData.features[1]);
    setInnerText('.ej-main-body-content .cnt-text-3', bannerData.features[2]);
    setInnerText('.ej-main-body-content .banner-cta', bannerData.cta);
}

function setReportsHeight() {
    let style = document.getElementById('reports-style');
    if (!style) {
        style = document.createElement('style');
        style.id = 'reports-style';
        document.body.appendChild(style);
    }
    style.textContent = `ej-sample{
        display: block;
        overflow: hidden;
        min-height: 600px
      }
      
      #reportviewer_viewerContainer {
        overflow-x: auto;
        overflow-y: hidden;
        min-height: 600px;
        height: auto !important;
      }
	  
	  #reportviewer{
        height: auto !important;
        width: 100% !important;
      }
      
      .e-image{
        top: 230px !important;
      }

      #reportviewer_loadingIndicator_WaitingPopup .e-text{
        top: 230px !important;
      }

      #reportviewer_loadingIndicator_WaitingPopup {
        min-height: 600px !important;
      }`;
}

function updateOverlay() {
    let mobileOverlay = document.querySelector('.mobile-overlay');
    let mobileSideBar = document.querySelector('ej-sidebar');
    if (!window.matchMedia('(max-width:550px)').matches) {
        mobileSideBar.classList.remove('ej-toc-mobile-slide-left');
        mobileOverlay.classList.add('e-hidden');
    }
}

function updateTab() {
    let sourceTab = document.querySelector('#parentTab .brs-tab[data-bs-target="#source"]');
    if (window.matchMedia('(max-width:850px)').matches) {
        var firstTabEl = document.querySelector('#parentTab .brs-tab:first-child');
        var tab = new bootstrap.Tab(firstTabEl);
        tab.show();
        sourceTab.hidden = true;
    } else {
        sourceTab.hidden = false;
    }
}

function getResponse(url) {
    return $.ajax({
        type: "GET",
        url: url,
        async: false
    }).responseText;
}

function resizeReportViewer() {
    let reportViewerElement = document.querySelector('.e-reportviewer.e-js');
    if (reportViewerElement) $(reportViewerElement).trigger('resize');
}
