var EJBarcode = (function () {
    function EJBarcode(rptDesigner) {
        this.customJSON = null;
        this.rootElement = null;
        this.customItemDiv = null;
        this.reportDesigner = null;
        this.loaderDiv = null;
        this.errMsgDiv = null;
        this.reportDesigner = rptDesigner;
    }
    EJBarcode.prototype.initializeItem = function (args) {
        args.isBuildInService = true;
        args.defaultHeight = 120;
        args.defaultWidth = 180;
        args.minimumHeight = 15;
        args.minimumWidth = 90;
        args.renderCallback = $.proxy(this.renderData, this);
        args.loadingCallback = $.proxy(this.showIndicator, this);
    };
    EJBarcode.prototype.renderItem = function (customJson, target, eventData) {
        if (eventData.eventName === 'begin') {
            this.customJSON = customJson;
            this.rootElement = target;
            this.renderBarcode();
        }
    };
    EJBarcode.prototype.renderBarcode = function () {
        this.customItemDiv = ej.buildTag('div.customitem', '', {
            'width': '100%',
            'height': '100%',
            'border': '1pt dotted gray',
            'box-sizing': 'border-box',
            '-moz-box-sizing': 'border-box',
            '-webkit-box-sizing': 'border-box',
            'overflow': 'hidden', 'position': 'absolute'
        }, {
            'id': this.customJSON.Name + '_customItem'
        });
        var loaderDiv = this.loaderDiv = ej.buildTag('div.e-rptdesigner-loaderDiv', '', {
            'width': '100%', 'height': '100%', 'display': 'none', 'opacity': '0.9',
            'position': 'absolute', 'border': '0.5px dotted black',
            'background-color': 'white',
            'z-index': '4000', 'overflow': 'hidden'
        });
        var spinnerDiv = ej.buildTag('div.e-rptdesigner-spinnerDiv', '', {
            'border': '5px solid #f3f3f3',
            'border-radius': '50%', 'margin': '-17.5px 0 0 -17.5px',
            'border-top': '5px solid #3498db',
            '-webkit-animation': 'spin 2s linear infinite',
            'animation': 'spin 2s linear infinite',
            'background': 'transparent',
            'position': 'absolute',
            'left': '50%',
            'top': '50%',
            'cursor': 'default',
            'height': '25px',
            'width': '25px'
        });
        var errorRootDiv = this.errMsgDiv = ej.buildTag('div', '', {
            'display': 'none', 'position': 'relative', 'z-index': '3000',
            'font-family': 'Segoe UI', 'font-size': '13px', 'height': '100%', 'width': '100%'
        });
        var errorDiv = ej.buildTag('div', 'Failed to load barcode', {
            'display': 'table-cell', 'overflow': 'hidden', 'font-family': 'Segoe UI',
            'font-size': '13px', 'vertical-align': 'middle', 'text-align': 'center'
        });
        this.rootElement.append(loaderDiv);
        loaderDiv.append(spinnerDiv);
        errorRootDiv.append(errorDiv);
        this.customItemDiv.append(errorRootDiv);
        this.rootElement.append(this.customItemDiv);
    };
    EJBarcode.prototype.onPropertyChange = function (name, oldValue, newValue) {
        var args = [];
        for (var _i = 3; _i < arguments.length; _i++) {
            args[_i - 3] = arguments[_i];
        }
        switch (name) {
            case 'BarcodeValue':
                this.updatePropertyVal(name, newValue);
                break;
            case 'BarcodeType':
                this.updatePropertyVal(name, newValue);
                break;
            case 'DisplayBarcodeText':
                this.updatePropertyVal(name, (newValue === true) ? 'true' : 'false');
                break;
            case 'AutoScale':
                this.updatePropertyVal(name, newValue ? newValue : 'Default');
                break;
            case 'BarcodeRotation':
                this.updatePropertyVal(name, newValue ? newValue : 'None');
                break;
        }
    };
    EJBarcode.prototype.updatePropertyUIValue = function (name, value) {
    };
    EJBarcode.prototype.onPositionChanged = function (top, left) {
    };
    EJBarcode.prototype.onSizeChanged = function (height, width) {
        if (!ej.isNullOrUndefined(height) && !ej.isNullOrUndefined(width)) {
            this.customItemDiv.css({
                width: width,
                height: height
            });
        }
        else if (!ej.isNullOrUndefined(height) && ej.isNullOrUndefined(width)) {
            this.customItemDiv.css({
                height: height
            });
        }
        else if (ej.isNullOrUndefined(height) && !ej.isNullOrUndefined(width)) {
            this.customItemDiv.css({
                width: width
            });
        }
    };
    EJBarcode.prototype.getPropertyGridItems = function (baseProperties) {
        var barCodeType = this.getPropertyVal('BarcodeType');
        var itemProperties = [{
                'CategoryId': 'basicsettings',
                'DisplayName': 'categoryBasicSettings',
                'IsExpand': true,
                'Items': [
                    {
                        'ItemId': 'barcodetype',
                        'Name': 'BarcodeType',
                        'DisplayName': 'BarcodeType',
                        'Value': barCodeType,
                        'ItemType': 'DropDown',
                        'EnableExpression': false,
                        'ValueList': ['Code39', 'Code39Extended', 'Code11', 'Codabar', 'Code93', 'Code128', 'Code128A', 'Code128B',
                            'Code128C', 'GS1-128', 'UpcBarcode', 'EAN-13', 'EAN-8', 'Code39 Mod 43', 'Interleaved 2 of 5',
                            'Standard 2 of 5', 'Pharmacode']
                    },
                    {
                        'ItemId': 'barcodevalue',
                        'Name': 'BarcodeValue',
                        'DisplayName': 'barcodeValue',
                        'EnableExpression': true,
                        'Value': this.getPropertyVal('BarcodeValue'),
                        'ItemType': 'TextBox'
                    },
                    {
                        'ItemId': 'displaybarcodetext',
                        'Name': 'DisplayBarcodeText',
                        'DisplayName': 'displayText',
                        'Value': this.isDisplayText() ? true : false,
                        'ItemType': 'Bool',
                        'EnableExpression': false
                    },
                    {
                        'ItemId': 'barcodeautoscale',
                        'Name': 'AutoScale',
                        'DisplayName': 'autoScaleLabel',
                        'Value': this.getAutoScaleVal(this.getPropertyVal('AutoScale')),
                        'ItemType': 'DropDown',
                        'EnableExpression': false,
                        'ValueList': this.getAutoScaleList()
                    },
                    {
                        'ItemId': 'barcoderotation',
                        'Name': 'BarcodeRotation',
                        'DisplayName': 'barcodeRotationLabel',
                        'Value': this.getBarcodeRotation(this.getPropertyVal('BarcodeRotation')),
                        'ItemType': 'DropDown',
                        'EnableExpression': false,
                        'ValueList': this.getRotationLevel()
                    }
                ]
            }
        ];
        baseProperties.HeaderText = this.customJSON.Name;
        baseProperties.PropertyType = 'barcode';
        baseProperties.SubType = 'barcode';
        baseProperties.IsEditHeader = true;
        baseProperties.Items = $.merge(itemProperties, baseProperties.Items);
        return baseProperties;
    };
    EJBarcode.prototype.getPropertyVal = function (name) {
        if (this.customJSON.CustomProperties && this.customJSON.CustomProperties.length > 0) {
            for (var index = 0; index < this.customJSON.CustomProperties.length; index++) {
                if (this.customJSON.CustomProperties[index].Name === name) {
                    return this.customJSON.CustomProperties[index].Value;
                }
            }
        }
        return null;
    };
    EJBarcode.prototype.setPropertyVal = function (name, val) {
        if (this.customJSON.CustomProperties === null) {
            this.customJSON.CustomProperties = [];
        }
        this.customJSON.CustomProperties.push(new ej.ReportModel.CustomProperty(name, val));
    };
    EJBarcode.prototype.updatePropertyVal = function (propertyName, value) {
        var isUpdated = false;
        if (this.customJSON.CustomProperties && this.customJSON.CustomProperties.length > 0) {
            for (var index = 0; index < this.customJSON.CustomProperties.length; index++) {
                if (this.customJSON.CustomProperties[index].Name === propertyName) {
                    this.customJSON.CustomProperties[index].Value = value;
                    isUpdated = true;
                    break;
                }
            }
        }
        if (!isUpdated) {
            this.setPropertyVal(propertyName, value);
        }
        if (propertyName === 'AutoScale') {
            this.updateSizingProperty(value);
        }
    };
    EJBarcode.prototype.updateSizingProperty = function (autoScaleValue) {
        var customProps = this.customJSON && this.customJSON.CustomProperties;
        if (!customProps) {
            return;
        }
        var isDisable = autoScaleValue && autoScaleValue.toLowerCase() === 'disable';
        var sizingIndex = -1;
        for (var index = 0; index < customProps.length; index++) {
            if (customProps[index].Name === 'Sizing') {
                sizingIndex = index;
                break;
            }
        }
        if (isDisable) {
            if (sizingIndex !== -1) {
                customProps[sizingIndex].Value = 'Clip';
            }
            else {
                this.setPropertyVal('Sizing', 'Clip');
            }
        }
        else {
            if (sizingIndex !== -1) {
                customProps.splice(sizingIndex, 1);
            }
        }
    };
    EJBarcode.prototype.getReportItemJson = function () {
        if (this.customJSON === null) {
            this.customJSON = new ej.ReportModel.CustomReportItem().getModel();
            this.setPropertyVal('BarcodeValue', '00000');
            this.setPropertyVal('BarcodeType', 'Code39');
            this.setPropertyVal('DisplayBarcodeText', 'true');
            this.setPropertyVal('AutoScale', 'Default');
            this.setPropertyVal('BarcodeRotation', 'None');
        }
        return this.customJSON;
    };
    EJBarcode.prototype.getRotationLevel = function () {
        return [
            {
                text: 'rotationnone', value: 'None'
            },
            {
                text: 'rotate90degrees', value: 'Rotate90Degrees'
            },
            {
                text: 'rotate180degrees', value: 'Rotate180Degrees'
            },
            {
                text: 'rotate270degrees', value: 'Rotate270Degrees'
            }
        ];
    };
    EJBarcode.prototype.getBarcodeRotation = function (rotation) {
        if (ej.isNullOrUndefined(rotation)) {
            return 'None';
        }
        var rotationVal = String(rotation).toLowerCase();
        switch (rotationVal) {
            case 'none': return 'None';
            case 'rotate90degrees': return 'Rotate90Degrees';
            case 'rotate180degrees': return 'Rotate180Degrees';
            case 'rotate270degrees': return 'Rotate270Degrees';
        }
        return 'None';
    };
    EJBarcode.prototype.getAutoScaleList = function () {
        return [
            {
                text: 'autoscaledefault', value: 'Default'
            },
            {
                text: 'autoscaleenable', value: 'Enable'
            },
            {
                text: 'autoscaledisable', value: 'Disable'
            }
        ];
    };
    EJBarcode.prototype.getAutoScaleVal = function (autoScale) {
        var autoScaleVal = autoScale ? autoScale.toLowerCase() : '';
        switch (autoScaleVal) {
            case 'default': return 'Default';
            case 'enable': return 'Enable';
            case 'disable': return 'Disable';
        }
        return 'Default';
    };
    EJBarcode.prototype.setReportItemJson = function (reportItem) {
        this.customJSON = reportItem;
    };
    EJBarcode.prototype.dispose = function () {
    };
    EJBarcode.prototype.undoRedoAction = function (args) {
    };
    EJBarcode.prototype.isDisplayText = function () {
        return (this.getPropertyVal('DisplayBarcodeText').toLowerCase()) === 'true';
    };
    EJBarcode.prototype.getLocale = function (text) {
        var barcodeLocale;
        var defaultLocale = EJBarcode.Locale['en-US'];
        if (this.reportDesigner && !ej.isNullOrUndefined(this.reportDesigner.model) &&
            !ej.isNullOrUndefined(EJBarcode.Locale[this.reportDesigner.model.locale])) {
            barcodeLocale = EJBarcode.Locale[this.reportDesigner.model.locale];
        }
        else {
            barcodeLocale = defaultLocale;
        }
        switch (text.toLowerCase()) {
            case 'barcodevalue':
                if (barcodeLocale && barcodeLocale.barcodeValue) {
                    return barcodeLocale.barcodeValue;
                }
                return defaultLocale.barcodeValue;
            case 'barcodetype':
                if (barcodeLocale && barcodeLocale.barcodeType) {
                    return barcodeLocale.barcodeType;
                }
                return defaultLocale.barcodeType;
            case 'displaytext':
                if (barcodeLocale && barcodeLocale.textVisibility) {
                    return barcodeLocale.textVisibility;
                }
                return defaultLocale.textVisibility;
            case 'autoscalelabel':
                if (barcodeLocale && barcodeLocale.autoScale.autoScaleLabel) {
                    return barcodeLocale.autoScale.autoScaleLabel;
                }
                return defaultLocale.autoScale.autoScaleLabel;
            case 'autoscaledefault':
                if (barcodeLocale && barcodeLocale.autoScale.autoScaleCategaroy.default) {
                    return barcodeLocale.autoScale.autoScaleCategaroy.default;
                }
                return defaultLocale.autoScale.autoScaleCategaroy.default;
            case 'autoscaleenable':
                if (barcodeLocale && barcodeLocale.autoScale.autoScaleCategaroy.enable) {
                    return barcodeLocale.autoScale.autoScaleCategaroy.enable;
                }
                return defaultLocale.autoScale.autoScaleCategaroy.enable;
            case 'autoscaledisable':
                if (barcodeLocale && barcodeLocale.autoScale.autoScaleCategaroy.disable) {
                    return barcodeLocale.autoScale.autoScaleCategaroy.disable;
                }
                return defaultLocale.autoScale.autoScaleCategaroy.disable;
            case 'categorybasicsettings':
                if (barcodeLocale && barcodeLocale.categoryBasicSettings) {
                    return barcodeLocale.categoryBasicSettings;
                }
                return defaultLocale.categoryBasicSettings;
            case 'barcoderotationlabel':
                if (barcodeLocale && barcodeLocale.barcodeRotationLabel) {
                    return barcodeLocale.barcodeRotationLabel;
                }
                return defaultLocale.barcodeRotationLabel;
            case 'rotationnone':
                if (barcodeLocale && barcodeLocale.barcodeRotation.rotationNone) {
                    return barcodeLocale.barcodeRotation.rotationNone;
                }
                return defaultLocale.barcodeRotation.rotationNone;
            case 'rotate90degrees':
                if (barcodeLocale && barcodeLocale.barcodeRotation.rotate90degrees) {
                    return barcodeLocale.barcodeRotation.rotate90degrees;
                }
                return defaultLocale.barcodeRotation.rotate90degrees;
            case 'rotate180degrees':
                if (barcodeLocale && barcodeLocale.barcodeRotation.rotate180degrees) {
                    return barcodeLocale.barcodeRotation.rotate180degrees;
                }
                return defaultLocale.barcodeRotation.rotate180degrees;
            case 'rotate270degrees':
                if (barcodeLocale && barcodeLocale.barcodeRotation.rotate270degrees) {
                    return barcodeLocale.barcodeRotation.rotate270degrees;
                }
                return defaultLocale.barcodeRotation.rotate270degrees;
        }
        return text;
    };
    EJBarcode.prototype.renderData = function (args) {
        this.customItemDiv.css('background-image', 'none');
        if (args && args.data && typeof args.data === 'string' && args.data.indexOf('Sf_Exception') !== -1) {
            this.errMsgDiv.css('display', 'table');
            this.errMsgDiv.find('div').text('Failed to load barcode - ' + args.data.replace('Sf_Exception - ', ''));
        }
        else if (args.isLoaded && args.data) {
            this.errMsgDiv.css('display', 'none');
            var autoScaleVal = this.getPropertyVal('AutoScale');
            this.customItemDiv.css({
                'background-image': 'url(data:image/BMP;base64,' + args.data + ')',
                'background-repeat': 'no-repeat',
                'background-position': 'left top',
                'background-size': autoScaleVal && autoScaleVal.toLowerCase() === 'disable' ? '' : '100% 100%'
            });
        }
        else {
            this.errMsgDiv.css('display', 'table');
            this.errMsgDiv.find('div').text('Failed to load barcode');
        }
    };
    EJBarcode.prototype.showIndicator = function (isShow) {
        this.loaderDiv.css('display', isShow ? 'block' : 'none');
    };
    return EJBarcode;
}());
EJBarcode.Locale = {};
EJBarcode.Locale['en-NZ'] = {
    barcodeValue: 'Text',
    barcodeType: 'Symbology Type',
    textVisibility: 'Text Visibility',
    autoScale: {
        autoScaleLabel: 'Auto Scale',
        autoScaleCategaroy: {
            default: 'Default',
            enable: 'Enable',
            disable: 'Disable'
        }
    },
    categoryBasicSettings: 'Basic Settings',
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'None',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Display any barcode type.',
        description: 'Displays the barcodes.',
        title: 'Barcode'
    }
};
EJBarcode.Locale['en-US'] = {
    barcodeValue: 'Text',
    barcodeType: 'Symbology Type',
    textVisibility: 'Text Visibility',
    autoScale: {
        autoScaleLabel: 'Auto Scale',
        autoScaleCategaroy: {
            default: 'Default',
            enable: 'Enable',
            disable: 'Disable'
        }
    },
    categoryBasicSettings: 'Basic Settings',
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'None',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Display any barcode type.',
        description: 'Displays the barcodes.',
        title: 'Barcode'
    }
};
EJBarcode.Locale['lt-LT'] = {
    barcodeValue: 'Tekstas',
    barcodeType: 'Brūkšninio kodo tipas',
    textVisibility: 'Teksto matomumas',
    autoScale: {
        autoScaleLabel: 'Automatinis mastas',
        autoScaleCategaroy: {
            default: 'Numatytasis',
            enable: 'Įgalinti',
            disable: 'Išjungti'
        }
    },
    categoryBasicSettings: 'Pagrindiniai nustatymai',
    barcodeRotationLabel: 'Pasukimas',
    barcodeRotation: {
        rotationNone: 'Nėra',
        rotate90degrees: '90°',
        rotate180degrees: '180°',
        rotate270degrees: '270°'
    },
    toolTip: {
        requirements: 'Rodo įvairių tipų brūkšninius kodus.',
        description: 'Rodo brūkšninius kodus.',
        title: 'Brūkšninis kodas'
    }
};
EJBarcode.Locale['fi-FI'] = {
    barcodeValue: 'Teksti',
    barcodeType: 'Symbologiatyyppi',
    textVisibility: 'Tekstin näkyvyys',
    autoScale: {
        autoScaleLabel: 'Automaattinen skaalaus',
        autoScaleCategaroy: {
            default: 'Oletus',
            enable: 'Ota käyttöön',
            disable: 'Poista käytöstä'
        }
    },
    categoryBasicSettings: 'Perusasetukset',
    barcodeRotationLabel: 'Kierto',
    barcodeRotation: {
        rotationNone: 'Ei',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Näytä mikä tahansa viivakoodityyppi.',
        description: 'Näyttää viivakoodin.',
        title: 'Viivakoodi'
    }
};
EJBarcode.Locale['id-ID'] = {
    barcodeValue: 'Teks',
    barcodeType: 'Jenis Simbologi',
    textVisibility: 'Visibilitas Teks',
    autoScale: {
        autoScaleLabel: 'Skala Otomatis',
        autoScaleCategaroy: {
            default: 'Default',
            enable: 'Aktifkan',
            disable: 'Nonaktifkan'
        }
    },
    categoryBasicSettings: 'Pengaturan Dasar',
    barcodeRotationLabel: 'Rotasi',
    barcodeRotation: {
        rotationNone: 'Tidak Ada',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Tampilkan jenis barcode apa pun.',
        description: 'Menampilkan barcode.',
        title: 'Barcode'
    }
};
EJBarcode.Locale['da-DK'] = {
    barcodeValue: 'Tekst',
    barcodeType: 'Symbologitype',
    textVisibility: 'Tekstsynlighed',
    autoScale: {
        autoScaleLabel: 'Automatisk skalering',
        autoScaleCategaroy: {
            default: 'Standard',
            enable: 'Aktiver',
            disable: 'Deaktiver'
        }
    },
    categoryBasicSettings: 'Grundindstillinger',
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'Ingen',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Vis alle stregkodetyper.',
        description: 'Viser stregkoder.',
        title: 'Stregkode'
    }
};
EJBarcode.Locale['nl-NL'] = {
    barcodeValue: 'Tekst',
    barcodeType: 'Symbologietype',
    textVisibility: 'Tekstzichtbaarheid',
    autoScale: {
        autoScaleLabel: 'Automatische schaling',
        autoScaleCategaroy: {
            default: 'Standaard',
            enable: 'Inschakelen',
            disable: 'Uitschakelen'
        }
    },
    categoryBasicSettings: 'Basisinstellingen',
    barcodeRotationLabel: 'Rotatie',
    barcodeRotation: {
        rotationNone: 'Geen',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Kan elk barcodetype weergeven.',
        description: 'Toont de barcodes.',
        title: 'Barcode'
    }
};
EJBarcode.Locale['en-GB'] = {
    barcodeValue: 'Text',
    barcodeType: 'Symbology Type',
    textVisibility: 'Text Visibility',
    autoScale: {
        autoScaleLabel: 'Auto Scale',
        autoScaleCategaroy: {
            default: 'Default',
            enable: 'Enable',
            disable: 'Disable'
        }
    },
    categoryBasicSettings: 'Basic Settings',
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'None',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Display any barcode type.',
        description: 'Displays the barcodes.',
        title: 'Barcode'
    }
};
EJBarcode.Locale['el-GR'] = {
    barcodeValue: 'Κείμενο',
    barcodeType: 'Τύπος συμβολογίας',
    textVisibility: 'Ορατότητα κειμένου',
    autoScale: {
        autoScaleLabel: 'Αυτόματη κλιμάκωση',
        autoScaleCategaroy: {
            default: 'Προεπιλογή',
            enable: 'Ενεργοποίηση',
            disable: 'Απενεργοποίηση'
        }
    },
    categoryBasicSettings: 'Βασικές ρυθμίσεις',
    barcodeRotationLabel: 'Περιστροφή',
    barcodeRotation: {
        rotationNone: 'Καμία',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Προβάλλει οποιονδήποτε τύπο γραμμωτού κώδικα.',
        description: 'Εμφανίζει γραμμωτούς κώδικες.',
        title: 'Γραμμωτός κώδικας'
    }
};
EJBarcode.Locale['fr-FR'] = {
    barcodeValue: 'Texte',
    barcodeType: 'Type de symbologie',
    textVisibility: 'Visibilite du texte',
    autoScale: {
        autoScaleLabel: 'Mise à l\'échelle automatique',
        autoScaleCategaroy: {
            default: 'Défaut',
            enable: 'Activer',
            disable: 'Désactiver'
        }
    },
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'Aucun',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    categoryBasicSettings: 'Paramètres de base',
    toolTip: {
        requirements: 'Afficher n\'importe quel type de code à barres.',
        description: 'Affiche les codes barres.',
        title: 'code à barre'
    }
};
EJBarcode.Locale['he-IL'] = {
    barcodeValue: 'טקסט',
    barcodeType: 'סוג סימנים',
    textVisibility: 'הצגת טקסט',
    autoScale: {
        autoScaleLabel: 'קנה מידה אוטומטי',
        autoScaleCategaroy: {
            default: 'ברירת מחדל',
            enable: 'הפעל',
            disable: 'השבת'
        }
    },
    barcodeRotationLabel: 'סיבוב',
    barcodeRotation: {
        rotationNone: 'ללא',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    categoryBasicSettings: 'הגדרות בסיסיות',
    toolTip: {
        requirements: 'הצג כל סוג של ברקוד.',
        description: 'מציג ברקודים.',
        title: 'ברקוד'
    }
};
EJBarcode.Locale['hu-HU'] = {
    barcodeValue: 'Szöveg',
    barcodeType: 'Vonalkód típusa',
    textVisibility: 'Szöveg megjelenítése',
    autoScale: {
        autoScaleLabel: 'Automatikus méretezés',
        autoScaleCategaroy: {
            default: 'Alapértelmezett',
            enable: 'Engedélyezés',
            disable: 'Letiltás'
        }
    },
    categoryBasicSettings: 'Alapbeállítások',
    barcodeRotationLabel: 'Elforgatás',
    barcodeRotation: {
        rotationNone: 'Nincs',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Bármilyen vonalkódtípus megjelenítése.',
        description: 'Vonalkódok megjelenítése.',
        title: 'Vonalkód'
    }
};
EJBarcode.Locale['ja-JP'] = {
    barcodeValue: 'テキスト',
    barcodeType: 'シンボロジータイプ',
    textVisibility: 'テキストの表示',
    autoScale: {
        autoScaleLabel: '自動スケール',
        autoScaleCategaroy: {
            default: 'デフォルト',
            enable: '有効',
            disable: '無効'
        }
    },
    barcodeRotationLabel: '回転',
    barcodeRotation: {
        rotationNone: 'なし',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    categoryBasicSettings: '基本設定',
    toolTip: {
        requirements: 'すべてのバーコードタイプを表示します。',
        description: 'バーコードを表示します。',
        title: 'バーコード'
    }
};
EJBarcode.Locale['lv-LV'] = {
    barcodeValue: 'Teksts',
    barcodeType: 'Simboloģijas tips',
    textVisibility: 'Teksta redzamība',
    autoScale: {
        autoScaleLabel: 'Automātiskā mēroga maiņa',
        autoScaleCategaroy: {
            default: 'Noklusējuma',
            enable: 'Iespējot',
            disable: 'Atspējot'
        }
    },
    categoryBasicSettings: 'Pamata iestatījumi',
    barcodeRotationLabel: 'Pagriešana',
    barcodeRotation: {
        rotationNone: 'Nav',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Attēlo jebkura veida svītrkodu.',
        description: 'Parāda svītrkodus.',
        title: 'Svītrkods'
    }
};
EJBarcode.Locale['pt-PT'] = {
    barcodeValue: 'Texto',
    barcodeType: 'Tipo de simbologia',
    textVisibility: 'Visibilidade do texto',
    autoScale: {
        autoScaleLabel: 'Escala automática',
        autoScaleCategaroy: {
            default: 'Padrão',
            enable: 'Ativar',
            disable: 'Desativar'
        }
    },
    barcodeRotationLabel: 'Rotação',
    barcodeRotation: {
        rotationNone: 'Nenhuma',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    categoryBasicSettings: 'Configurações básicas',
    toolTip: {
        requirements: 'Exibe qualquer tipo de código de barras.',
        description: 'Exibe os códigos de barras.',
        title: 'Código de barras'
    }
};
EJBarcode.Locale['ru-RU'] = {
    barcodeValue: 'Текст',
    barcodeType: 'Тип символики',
    textVisibility: 'Отображение текста',
    autoScale: {
        autoScaleLabel: 'Автоматическое масштабирование',
        autoScaleCategaroy: {
            default: 'По умолчанию',
            enable: 'Включить',
            disable: 'Отключить'
        }
    },
    barcodeRotationLabel: 'Вращение',
    barcodeRotation: {
        rotationNone: 'Нет',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    categoryBasicSettings: 'Основные настройки',
    toolTip: {
        requirements: 'Отображает любой тип штрихкода.',
        description: 'Отображает штрихкоды.',
        title: 'Штрихкод'
    }
};
EJBarcode.Locale['th-TH'] = {
    barcodeValue: 'ข้อความ',
    barcodeType: 'ประเภทสัญลักษณ์',
    textVisibility: 'การแสดงข้อความ',
    autoScale: {
        autoScaleLabel: 'สเกลอัตโนมัติ',
        autoScaleCategaroy: {
            default: 'ค่าเริ่มต้น',
            enable: 'เปิด',
            disable: 'ปิด'
        }
    },
    categoryBasicSettings: 'การตั้งค่าพื้นฐาน',
    barcodeRotationLabel: 'การหมุน',
    barcodeRotation: {
        rotationNone: 'ไม่มี',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'แสดงบาร์โค้ดได้ทุกประเภท',
        description: 'แสดงผลบาร์โค้ด',
        title: 'บาร์โค้ด'
    }
};
EJBarcode.Locale['zh-Hans'] = {
    barcodeValue: '文本',
    barcodeType: '符号类型',
    textVisibility: '文本可见性',
    autoScale: {
        autoScaleLabel: '自动缩放',
        autoScaleCategaroy: {
            default: '默认',
            enable: '启用',
            disable: '禁用'
        }
    },
    barcodeRotationLabel: '旋转',
    barcodeRotation: {
        rotationNone: '无',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    categoryBasicSettings: '基本设置',
    toolTip: {
        requirements: '显示任何条码类型。',
        description: '显示条码。',
        title: '条码'
    }
};
EJBarcode.Locale['zh-Hant'] = {
    barcodeValue: '文字',
    barcodeType: '符號類型',
    textVisibility: '文字可見性',
    autoScale: {
        autoScaleLabel: '自動縮放',
        autoScaleCategaroy: {
            default: '預設',
            enable: '啟用',
            disable: '停用'
        }
    },
    barcodeRotationLabel: '旋轉',
    barcodeRotation: {
        rotationNone: '無',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    categoryBasicSettings: '基本設定',
    toolTip: {
        requirements: '顯示任何條碼類型。',
        description: '顯示條碼。',
        title: '條碼'
    }
};
EJBarcode.Locale['cs-CZ'] = {
    barcodeValue: 'Text',
    barcodeType: 'Typ symbologie',
    textVisibility: 'Viditelnost textu',
    autoScale: {
        autoScaleLabel: 'Automatické měřítko',
        autoScaleCategaroy: {
            default: 'Výchozí',
            enable: 'Povolit',
            disable: 'Zakázat'
        }
    },
    categoryBasicSettings: 'Základní nastavení',
    barcodeRotationLabel: 'Rotace',
    barcodeRotation: {
        rotationNone: 'Žádná',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Zobrazit libovolný typ čárového kódu.',
        description: 'Zobrazí čárové kódy.',
        title: 'Čárový kód'
    }
};
EJBarcode.Locale['et-EE'] = {
    barcodeValue: 'Tekst',
    barcodeType: 'Sümboolika tüüp',
    textVisibility: 'Teksti nähtavus',
    autoScale: {
        autoScaleLabel: 'Automaatne skaaleerimine',
        autoScaleCategaroy: {
            default: 'Vaikimisi',
            enable: 'Luba',
            disable: 'Keela'
        }
    },
    categoryBasicSettings: 'Põhiseaded',
    barcodeRotationLabel: 'Pööramine',
    barcodeRotation: {
        rotationNone: 'Puudub',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Kuvab mis tahes vöötkoodi tüübi.',
        description: 'Kuvab vöötkoodid.',
        title: 'Vöötkood'
    }
};
EJBarcode.Locale['ko-KR'] = {
    barcodeValue: '텍스트',
    barcodeType: '심볼로지 유형',
    textVisibility: '텍스트 표시',
    autoScale: {
        autoScaleLabel: '자동 크기 조정',
        autoScaleCategaroy: {
            default: '기본값',
            enable: '활성화',
            disable: '비활성화'
        }
    },
    categoryBasicSettings: '기본 설정',
    barcodeRotationLabel: '회전',
    barcodeRotation: {
        rotationNone: '없음',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: '모든 바코드 유형을 표시합니다.',
        description: '바코드를 표시합니다.',
        title: '바코드'
    }
};
EJBarcode.Locale['nb-NO'] = {
    barcodeValue: 'Tekst',
    barcodeType: 'Symbolologitype',
    textVisibility: 'Tekstsynlighet',
    autoScale: {
        autoScaleLabel: 'Automatisk skalering',
        autoScaleCategaroy: {
            default: 'Standard',
            enable: 'Aktiver',
            disable: 'Deaktiver'
        }
    },
    categoryBasicSettings: 'Grunnleggende innstillinger',
    barcodeRotationLabel: 'Rotasjon',
    barcodeRotation: {
        rotationNone: 'Ingen',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    },
    toolTip: {
        requirements: 'Vis enhver strekkodetype.',
        description: 'Viser strekkodene.',
        title: 'Strekkode'
    }
};
