var EJQRBarcode = (function () {
    function EJQRBarcode(rptDesigner) {
        this.customJSON = null;
        this.propertyPanel = null;
        this.rootElement = null;
        this.customItemDiv = null;
        this.reportDesigner = null;
        this.loaderDiv = null;
        this.errMsgDiv = null;
        this.reportDesigner = rptDesigner;
        this.propertyPanel = this.reportDesigner.getInstance('PropertyPanel');
    }
    EJQRBarcode.prototype.initializeItem = function (args) {
        args.isBuildInService = true;
        args.defaultHeight = 160;
        args.defaultWidth = 160;
        args.minimumHeight = 15;
        args.minimumWidth = 15;
        args.renderCallback = $.proxy(this.renderData, this);
        args.loadingCallback = $.proxy(this.showIndicator, this);
    };
    EJQRBarcode.prototype.renderItem = function (customJson, target, eventData) {
        if (eventData.eventName === 'begin') {
            this.customJSON = customJson;
            this.rootElement = target;
            this.renderBarcode();
        }
    };
    EJQRBarcode.prototype.renderBarcode = function () {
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
    EJQRBarcode.prototype.onPropertyChange = function (name, oldValue, newValue) {
        var args = [];
        for (var _i = 3; _i < arguments.length; _i++) {
            args[_i - 3] = arguments[_i];
        }
        switch (name) {
            case 'BarcodeType':
                newValue = this.setBarcodeType(newValue);
                this.updatePropertyVal(name, newValue);
                if (!this.reportDesigner.undoManager.isPerformAction) {
                    var baseInstance = this.rootElement.data('CustomItem');
                    var correctionOldVal = this.getPropertyVal('CorrectionLevel');
                    baseInstance.updatePropertyChange(this.getCorrectionId(oldValue), correctionOldVal, null);
                    var correctionId = this.getCorrectionId(newValue);
                    if (correctionId) {
                        var correctionNewVal = this.getCorrectionVal(newValue);
                        baseInstance.updatePropertyChange(this.getCorrectionId(newValue), null, correctionNewVal);
                        this.updatePropertyUIValue(correctionId, correctionNewVal);
                    }
                }
                break;
            case 'BarcodeValue':
                this.updatePropertyVal(name, newValue);
                break;
            case 'DisplayBarcodeText':
                this.updatePropertyVal(name, (newValue === true) ? 'true' : 'false');
                break;
            case 'AutoScale':
                this.updatePropertyVal(name, newValue ? newValue : 'Default');
                break;
            case 'QrcodeCorrectionLevel':
                newValue = this.getQrErrCorrLevel(newValue);
                this.updatePropertyVal('CorrectionLevel', newValue);
                break;
            case 'Pdf417CorrectionLevel':
                newValue = this.getPdfErrCorrLevel(newValue);
                this.updatePropertyVal('CorrectionLevel', newValue);
                break;
            case 'BarcodeRotation':
                this.updatePropertyVal(name, newValue ? newValue : 'None');
                break;
        }
    };
    EJQRBarcode.prototype.updatePropertyUIValue = function (name, value) {
        var customId = this.customJSON.UniqueId;
        switch (name) {
            case 'BarcodeType':
                this.propertyPanel.updatePropertyUIValue('barcodetype', value, customId);
                break;
            case 'BarcodeValue':
                this.propertyPanel.updatePropertyUIValue('barcodevalue', value, customId);
                break;
            case 'DisplayBarcodeText':
                this.propertyPanel.updatePropertyUIValue('displaybarcodetext', value, customId);
                break;
            case 'QrcodeCorrectionLevel':
                this.propertyPanel.updatePropertyUIValue('qrerrcorrlevel', value, customId);
                break;
            case 'Pdf417CorrectionLevel':
                this.propertyPanel.updatePropertyUIValue('pdferrcorrlevel', value, customId);
                break;
            case 'BarcodeRotation':
                this.propertyPanel.updatePropertyUIValue('barcoderotation', value, customId);
                break;
        }
    };
    EJQRBarcode.prototype.onPositionChanged = function (top, left) {
    };
    EJQRBarcode.prototype.onSizeChanged = function (height, width) {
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
    EJQRBarcode.prototype.getPropertyGridItems = function (baseProperties) {
        var itemProperties = [{
                'CategoryId': 'basicsettings',
                'DisplayName': 'categoryBasicSettings',
                'IsExpand': true,
                'Items': [
                    {
                        'ItemId': 'barcodetype',
                        'Name': 'BarcodeType',
                        'DisplayName': 'BarcodeType',
                        'Value': this.getBarcodeType(this.getPropertyVal('BarcodeType')),
                        'ItemType': 'DropDown',
                        'EnableExpression': false,
                        'DependentItems': [
                            {
                                'EnableItems': ['basicsettings_qrerrcorrlevel'],
                                'DisableItems': ['basicsettings_pdferrcorrlevel'],
                                'Value': ['QR Barcode']
                            },
                            {
                                'EnableItems': ['basicsettings_pdferrcorrlevel'],
                                'DisableItems': ['basicsettings_qrerrcorrlevel'],
                                'Value': ['PDF417']
                            },
                            {
                                'EnableItems': [],
                                'DisableItems': ['basicsettings_qrerrcorrlevel', 'basicsettings_pdferrcorrlevel'],
                                'Value': ['Data Matrix']
                            }
                        ],
                        'ValueList': ['QR Barcode', 'Data Matrix', 'PDF417']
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
                        'EnableExpression': false,
                        'IsVisible': false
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
                        'ItemId': 'qrerrcorrlevel',
                        'Name': 'QrcodeCorrectionLevel',
                        'DisplayName': 'correctionLabel',
                        'Value': this.getQrErrCorrLevel(this.getPropertyVal('CorrectionLevel')),
                        'ParentId': 'basicsettings_barcodetype',
                        'ItemType': 'DropDown',
                        'EnableExpression': false,
                        'ValueList': this.getQrcodeCorrectionLevel()
                    },
                    {
                        'ItemId': 'pdferrcorrlevel',
                        'Name': 'Pdf417CorrectionLevel',
                        'DisplayName': 'correctionLabel',
                        'Value': this.getPdfErrCorrLevel(this.getPropertyVal('CorrectionLevel')),
                        'ParentId': 'basicsettings_barcodetype',
                        'ItemType': 'DropDown',
                        'EnableExpression': false,
                        'ValueList': this.getPDF417CorrectionLevel()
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
        baseProperties.PropertyType = 'qrbarcode';
        baseProperties.SubType = 'qrbarcode';
        baseProperties.IsEditHeader = true;
        baseProperties.Items = $.merge(itemProperties, baseProperties.Items);
        return baseProperties;
    };
    EJQRBarcode.prototype.getPropertyVal = function (name) {
        if (this.customJSON.CustomProperties && this.customJSON.CustomProperties.length > 0) {
            for (var index = 0; index < this.customJSON.CustomProperties.length; index++) {
                if (this.customJSON.CustomProperties[index].Name === name) {
                    return this.customJSON.CustomProperties[index].Value;
                }
            }
        }
        return null;
    };
    EJQRBarcode.prototype.getPDF417CorrectionLevel = function () {
        return [
            {
                text: 'auto', value: 'Auto'
            },
            {
                text: 'level0', value: 'Level0'
            },
            {
                text: 'level1', value: 'Level1'
            },
            {
                text: 'level2', value: 'Level2'
            },
            {
                text: 'level3', value: 'Level3'
            },
            {
                text: 'level4', value: 'Level4'
            },
            {
                text: 'level5', value: 'Level5'
            },
            {
                text: 'level6', value: 'Level6'
            },
            {
                text: 'level7', value: 'Level7'
            },
            {
                text: 'level8', value: 'Level8'
            }
        ];
    };
    EJQRBarcode.prototype.getQrcodeCorrectionLevel = function () {
        return [
            {
                text: 'low', value: 'Low'
            },
            {
                text: 'medium', value: 'Medium'
            },
            {
                text: 'quartile', value: 'Quartile'
            },
            {
                text: 'high', value: 'High'
            }
        ];
    };
    EJQRBarcode.prototype.getAutoScaleList = function () {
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
    EJQRBarcode.prototype.getAutoScaleVal = function (autoScale) {
        var autoScaleVal = autoScale ? autoScale.toLowerCase() : '';
        switch (autoScaleVal) {
            case 'default': return 'Default';
            case 'enable': return 'Enable';
            case 'disable': return 'Disable';
        }
        return 'Default';
    };
    EJQRBarcode.prototype.getRotationLevel = function () {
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
    EJQRBarcode.prototype.getBarcodeRotation = function (rotation) {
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
    EJQRBarcode.prototype.getBarcodeType = function (type) {
        switch (type.toLowerCase()) {
            case 'qrbarcode': return 'QR Barcode';
            case 'datamatrix': return 'Data Matrix';
            case 'pdf417': return 'PDF417';
        }
        return type;
    };
    EJQRBarcode.prototype.getQrErrCorrLevel = function (level) {
        var errLvl = level ? level.toLowerCase() : '';
        switch (errLvl) {
            case 'low': return 'Low';
            case 'medium': return 'Medium';
            case 'quartile': return 'Quartile';
            case 'high': return 'High';
        }
        return 'Low';
    };
    EJQRBarcode.prototype.getPdfErrCorrLevel = function (level) {
        var errLvl = level ? level.toLowerCase() : '';
        switch (errLvl) {
            case 'auto': return 'Auto';
            case 'level0': return 'Level0';
            case 'level1': return 'Level1';
            case 'level2': return 'Level2';
            case 'level3': return 'Level3';
            case 'level4': return 'Level4';
            case 'level5': return 'Level5';
            case 'level6': return 'Level6';
            case 'level7': return 'Level7';
            case 'level8': return 'Level8';
        }
        return 'Auto';
    };
    EJQRBarcode.prototype.setBarcodeType = function (type) {
        var barcodeType = type.replace(/\s+/g, '');
        switch (barcodeType.toLowerCase()) {
            case 'qrbarcode': return 'QRBarcode';
            case 'datamatrix': return 'DataMatrix';
            case 'pdf417': return 'PDF417';
        }
        return type;
    };
    EJQRBarcode.prototype.getCorrectionVal = function (type) {
        var barcodeType = type.replace(/\s+/g, '');
        switch (barcodeType.toLowerCase()) {
            case 'qrbarcode': return this.getQrcodeCorrectionLevel()[0].value;
            case 'pdf417': return this.getPDF417CorrectionLevel()[0].value;
        }
        return null;
    };
    EJQRBarcode.prototype.getCorrectionId = function (type) {
        var barcodeType = type.replace(/\s+/g, '');
        switch (barcodeType.toLowerCase()) {
            case 'qrbarcode': return 'QrcodeCorrectionLevel';
            case 'pdf417': return 'Pdf417CorrectionLevel';
        }
        return null;
    };
    EJQRBarcode.prototype.setPropertyVal = function (name, val) {
        if (this.customJSON.CustomProperties === null) {
            this.customJSON.CustomProperties = [];
        }
        this.customJSON.CustomProperties.push(new ej.ReportModel.CustomProperty(name, val));
    };
    EJQRBarcode.prototype.updatePropertyVal = function (propertyName, value) {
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
    EJQRBarcode.prototype.updateSizingProperty = function (autoScaleValue) {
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
    EJQRBarcode.prototype.getReportItemJson = function () {
        if (this.customJSON === null) {
            this.customJSON = new ej.ReportModel.CustomReportItem().getModel();
            this.setPropertyVal('BarcodeValue', '00000');
            this.setPropertyVal('BarcodeType', 'QRBarcode');
            this.setPropertyVal('DisplayBarcodeText', 'true');
            this.setPropertyVal('AutoScale', 'Default');
            this.setPropertyVal('CorrectionLevel', 'Low');
            this.setPropertyVal('BarcodeRotation', 'None');
        }
        return this.customJSON;
    };
    EJQRBarcode.prototype.setReportItemJson = function (reportItem) {
        this.customJSON = reportItem;
    };
    EJQRBarcode.prototype.dispose = function () {
    };
    EJQRBarcode.prototype.isDisplayText = function () {
        return (this.getPropertyVal('DisplayBarcodeText').toLowerCase()) === 'true';
    };
    EJQRBarcode.prototype.undoRedoAction = function (args) {
    };
    EJQRBarcode.prototype.getLocale = function (text) {
        var barcodeLocale;
        var defaultLocale = EJQRBarcode.Locale['en-US'];
        if (this.reportDesigner && !ej.isNullOrUndefined(this.reportDesigner.model) &&
            !ej.isNullOrUndefined(EJQRBarcode.Locale[this.reportDesigner.model.locale])) {
            barcodeLocale = EJQRBarcode.Locale[this.reportDesigner.model.locale];
        }
        else {
            barcodeLocale = defaultLocale;
        }
        switch (text.toLowerCase()) {
            case 'barcodetype':
                if (barcodeLocale && barcodeLocale.barcodeType) {
                    return barcodeLocale.barcodeType;
                }
                return defaultLocale.barcodeType;
            case 'barcodevalue':
                if (barcodeLocale && barcodeLocale.barcodeValue) {
                    return barcodeLocale.barcodeValue;
                }
                return defaultLocale.barcodeValue;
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
            case 'correctionlabel':
                if (barcodeLocale && barcodeLocale.correctionLabel) {
                    return barcodeLocale.correctionLabel;
                }
                return defaultLocale.correctionLabel;
            case 'low':
                if (barcodeLocale && barcodeLocale.qrcodeCorrectionLevel.low) {
                    return barcodeLocale.qrcodeCorrectionLevel.low;
                }
                return defaultLocale.qrcodeCorrectionLevel.low;
            case 'medium':
                if (barcodeLocale && barcodeLocale.qrcodeCorrectionLevel.medium) {
                    return barcodeLocale.qrcodeCorrectionLevel.medium;
                }
                return defaultLocale.qrcodeCorrectionLevel.medium;
            case 'quartile':
                if (barcodeLocale && barcodeLocale.qrcodeCorrectionLevel.quartile) {
                    return barcodeLocale.qrcodeCorrectionLevel.quartile;
                }
                return defaultLocale.qrcodeCorrectionLevel.quartile;
            case 'high':
                if (barcodeLocale && barcodeLocale.qrcodeCorrectionLevel.high) {
                    return barcodeLocale.qrcodeCorrectionLevel.high;
                }
                return defaultLocale.qrcodeCorrectionLevel.high;
            case 'level0':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.level0) {
                    return barcodeLocale.pdf417CorrectionLevel.level0;
                }
                return defaultLocale.pdf417CorrectionLevel.level0;
            case 'level1':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.level1) {
                    return barcodeLocale.pdf417CorrectionLevel.level1;
                }
                return defaultLocale.pdf417CorrectionLevel.level1;
            case 'level2':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.level2) {
                    return barcodeLocale.pdf417CorrectionLevel.level2;
                }
                return defaultLocale.pdf417CorrectionLevel.level2;
            case 'level3':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.level3) {
                    return barcodeLocale.pdf417CorrectionLevel.level3;
                }
                return defaultLocale.pdf417CorrectionLevel.level3;
            case 'level4':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.level4) {
                    return barcodeLocale.pdf417CorrectionLevel.level4;
                }
                return defaultLocale.pdf417CorrectionLevel.level4;
            case 'level5':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.level5) {
                    return barcodeLocale.pdf417CorrectionLevel.level5;
                }
                return defaultLocale.pdf417CorrectionLevel.level5;
            case 'level6':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.level6) {
                    return barcodeLocale.pdf417CorrectionLevel.level6;
                }
                return defaultLocale.pdf417CorrectionLevel.level6;
            case 'level7':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.level7) {
                    return barcodeLocale.pdf417CorrectionLevel.level7;
                }
                return defaultLocale.pdf417CorrectionLevel.level7;
            case 'level8':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.level8) {
                    return barcodeLocale.pdf417CorrectionLevel.level8;
                }
                return defaultLocale.pdf417CorrectionLevel.level8;
            case 'auto':
                if (barcodeLocale && barcodeLocale.pdf417CorrectionLevel.auto) {
                    return barcodeLocale.pdf417CorrectionLevel.auto;
                }
                return defaultLocale.pdf417CorrectionLevel.auto;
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
    EJQRBarcode.prototype.renderData = function (args) {
        this.customItemDiv.css('background-image', 'none');
        if (args && args.data && typeof args.data === 'string' && args.data.indexOf('Sf_Exception') !== -1) {
            this.errMsgDiv.css('display', 'table');
            this.errMsgDiv.find('div').text('Failed to load barcode - ' + args.data.replace('Sf_Exception - ', ''));
        }
        else if (args.isLoaded && args.data) {
            this.errMsgDiv.css('display', 'none');
            this.customItemDiv.css({
                'background-image': 'url(data:image/BMP;base64,' + args.data + ')',
                'background-repeat': 'no-repeat',
                'background-position': 'left top',
                'background-size': '100% 100%'
            });
        }
        else {
            this.errMsgDiv.css('display', 'table');
            this.errMsgDiv.find('div').text('Failed to load barcode');
        }
    };
    EJQRBarcode.prototype.showIndicator = function (isShow) {
        this.loaderDiv.css('display', isShow ? 'block' : 'none');
    };
    return EJQRBarcode;
}());
EJQRBarcode.Locale = {};
EJQRBarcode.Locale['en-NZ'] = {
    barcodeType: 'Symbology Type',
    barcodeValue: 'Text',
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
    toolTip: {
        requirements: 'Display any barcode type.',
        description: 'Displays the barcodes.',
        title: 'QRBarcode'
    },
    correctionLabel: 'Correction Level',
    qrcodeCorrectionLevel: {
        low: 'Low',
        medium: 'Medium',
        quartile: 'Quartile',
        high: 'High'
    },
    pdf417CorrectionLevel: {
        auto: 'Auto',
        level0: 'Level0',
        level1: 'Level1',
        level2: 'Level2',
        level3: 'Level3',
        level4: 'Level4',
        level5: 'Level5',
        level6: 'Level6',
        level7: 'Level7',
        level8: 'Level8',
    },
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'None',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['en-US'] = {
    barcodeType: 'Symbology Type',
    barcodeValue: 'Text',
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
    toolTip: {
        requirements: 'Display any barcode type.',
        description: 'Displays the barcodes.',
        title: 'QRBarcode'
    },
    correctionLabel: 'Correction Level',
    qrcodeCorrectionLevel: {
        low: 'Low',
        medium: 'Medium',
        quartile: 'Quartile',
        high: 'High'
    },
    pdf417CorrectionLevel: {
        auto: 'Auto',
        level0: 'Level0',
        level1: 'Level1',
        level2: 'Level2',
        level3: 'Level3',
        level4: 'Level4',
        level5: 'Level5',
        level6: 'Level6',
        level7: 'Level7',
        level8: 'Level8',
    },
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'None',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['lt-LT'] = {
    barcodeType: 'Brūkšninio kodo tipas',
    barcodeValue: 'Tekstas',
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
    toolTip: {
        requirements: 'Rodo įvairių tipų brūkšninius kodus.',
        description: 'Rodo brūkšninius kodus.',
        title: 'QR kodas'
    },
    correctionLabel: 'Klaidų taisymo lygis',
    qrcodeCorrectionLevel: {
        low: 'Žemas',
        medium: 'Vidutinis',
        quartile: 'Kvartilis',
        high: 'Aukštas'
    },
    pdf417CorrectionLevel: {
        auto: 'Automatinis',
        level0: '0 lygis',
        level1: '1 lygis',
        level2: '2 lygis',
        level3: '3 lygis',
        level4: '4 lygis',
        level5: '5 lygis',
        level6: '6 lygis',
        level7: '7 lygis',
        level8: '8 lygis',
    },
    barcodeRotationLabel: 'Pasukimas',
    barcodeRotation: {
        rotationNone: 'Nėra',
        rotate90degrees: '90°',
        rotate180degrees: '180°',
        rotate270degrees: '270°'
    }
};
EJQRBarcode.Locale['fi-FI'] = {
    barcodeType: 'Symbologiatyyppi',
    barcodeValue: 'Teksti',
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
    toolTip: {
        requirements: 'Näytä mikä tahansa viivakoodityyppi.',
        description: 'Näyttää viivakoodin.',
        title: 'QRBarcode'
    },
    correctionLabel: 'Korjaustaso',
    qrcodeCorrectionLevel: {
        low: 'Matala',
        medium: 'Keskitaso',
        quartile: 'Kvartiili',
        high: 'Korkea'
    },
    pdf417CorrectionLevel: {
        auto: 'Automaattinen',
        level0: 'Taso 0',
        level1: 'Taso 1',
        level2: 'Taso 2',
        level3: 'Taso 3',
        level4: 'Taso 4',
        level5: 'Taso 5',
        level6: 'Taso 6',
        level7: 'Taso 7',
        level8: 'Taso 8',
    },
    barcodeRotationLabel: 'Kierto',
    barcodeRotation: {
        rotationNone: 'Ei',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['da-DK'] = {
    barcodeType: 'Symbologitype',
    barcodeValue: 'Tekst',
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
    toolTip: {
        requirements: 'Vis alle stregkodetyper.',
        description: 'Viser stregkoder.',
        title: 'QR-stregkode'
    },
    correctionLabel: 'Korrigeringsniveau',
    qrcodeCorrectionLevel: {
        low: 'Lav',
        medium: 'Middel',
        quartile: 'Kvartil',
        high: 'Høj'
    },
    pdf417CorrectionLevel: {
        auto: 'Automatisk',
        level0: 'Niveau 0',
        level1: 'Niveau 1',
        level2: 'Niveau 2',
        level3: 'Niveau 3',
        level4: 'Niveau 4',
        level5: 'Niveau 5',
        level6: 'Niveau 6',
        level7: 'Niveau 7',
        level8: 'Niveau 8',
    },
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'Ingen',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['nl-NL'] = {
    barcodeType: 'Symbologietype',
    barcodeValue: 'Tekst',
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
    toolTip: {
        requirements: 'Kan elk barcodetype weergeven.',
        description: 'Toont de barcodes.',
        title: 'QRBarcode'
    },
    correctionLabel: 'Correctieniveau',
    qrcodeCorrectionLevel: {
        low: 'Laag',
        medium: 'Gemiddeld',
        quartile: 'Kwartiel',
        high: 'Hoog'
    },
    pdf417CorrectionLevel: {
        auto: 'Auto',
        level0: 'Niveau0',
        level1: 'Niveau1',
        level2: 'Niveau2',
        level3: 'Niveau3',
        level4: 'Niveau4',
        level5: 'Niveau5',
        level6: 'Niveau6',
        level7: 'Niveau7',
        level8: 'Niveau8',
    },
    barcodeRotationLabel: 'Rotatie',
    barcodeRotation: {
        rotationNone: 'Geen',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['el-GR'] = {
    barcodeType: 'Τύπος συμβολογίας',
    barcodeValue: 'Κείμενο',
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
    toolTip: {
        requirements: 'Προβολή οποιουδήποτε τύπου γραμμωτού κώδικα.',
        description: 'Εμφανίζει τους γραμμωτούς κώδικες.',
        title: 'QRBarcode'
    },
    correctionLabel: 'Επίπεδο διόρθωσης',
    qrcodeCorrectionLevel: {
        low: 'Χαμηλό',
        medium: 'Μέσο',
        quartile: 'Τεταρτημόριο',
        high: 'Υψηλό'
    },
    pdf417CorrectionLevel: {
        auto: 'Αυτόματο',
        level0: 'Επίπεδο0',
        level1: 'Επίπεδο1',
        level2: 'Επίπεδο2',
        level3: 'Επίπεδο3',
        level4: 'Επίπεδο4',
        level5: 'Επίπεδο5',
        level6: 'Επίπεδο6',
        level7: 'Επίπεδο7',
        level8: 'Επίπεδο8',
    },
    barcodeRotationLabel: 'Περιστροφή',
    barcodeRotation: {
        rotationNone: 'Καμία',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['en-GB'] = {
    barcodeType: 'Symbology Type',
    barcodeValue: 'Text',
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
    toolTip: {
        requirements: 'Display any barcode type.',
        description: 'Displays the barcodes.',
        title: 'QRBarcode'
    },
    correctionLabel: 'Correction Level',
    qrcodeCorrectionLevel: {
        low: 'Low',
        medium: 'Medium',
        quartile: 'Quartile',
        high: 'High'
    },
    pdf417CorrectionLevel: {
        auto: 'Auto',
        level0: 'Level 0',
        level1: 'Level 1',
        level2: 'Level 2',
        level3: 'Level 3',
        level4: 'Level 4',
        level5: 'Level 5',
        level6: 'Level 6',
        level7: 'Level 7',
        level8: 'Level 8',
    },
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'None',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['fr-FR'] = {
    barcodeType: 'Type de symbologie',
    barcodeValue: 'Texte',
    textVisibility: 'Visibilite du texte',
    autoScale: {
        autoScaleLabel: 'Mise à l\'échelle automatique',
        autoScaleCategaroy: {
            default: 'Défaut',
            enable: 'Activer',
            disable: 'Désactiver'
        }
    },
    categoryBasicSettings: 'Paramètres de base',
    toolTip: {
        requirements: 'Afficher n\'importe quel type de code à barres.',
        description: 'Affiche les codes barres.',
        title: 'QRBarcode'
    },
    correctionLabel: 'Niveau de correction',
    qrcodeCorrectionLevel: {
        low: 'Faible',
        medium: 'Moyen',
        quartile: 'Quartile',
        high: 'Haut'
    },
    pdf417CorrectionLevel: {
        auto: 'Auto',
        level0: 'Niveau0',
        level1: 'Niveau1',
        level2: 'Niveau2',
        level3: 'Niveau3',
        level4: 'Niveau4',
        level5: 'Niveau5',
        level6: 'Niveau6',
        level7: 'Niveau7',
        level8: 'Niveau8',
    },
    barcodeRotationLabel: 'Rotation',
    barcodeRotation: {
        rotationNone: 'Aucun',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['he-IL'] = {
    barcodeType: 'סוג סימנים',
    barcodeValue: 'טקסט',
    textVisibility: 'הצגת טקסט',
    autoScale: {
        autoScaleLabel: 'קנה מידה אוטומטי',
        autoScaleCategaroy: {
            default: 'ברירת מחדל',
            enable: 'הפעל',
            disable: 'השבת'
        }
    },
    categoryBasicSettings: 'הגדרות בסיסיות',
    toolTip: {
        requirements: 'הצג כל סוג של ברקוד.',
        description: 'מציג ברקודים.',
        title: 'ברקוד QR'
    },
    correctionLabel: 'רמת תיקון',
    qrcodeCorrectionLevel: {
        low: 'נמוכה',
        medium: 'בינונית',
        quartile: 'רמה רבעית',
        high: 'גבוהה'
    },
    pdf417CorrectionLevel: {
        auto: 'אוטומטית',
        level0: 'רמה 0',
        level1: 'רמה 1',
        level2: 'רמה 2',
        level3: 'רמה 3',
        level4: 'רמה 4',
        level5: 'רמה 5',
        level6: 'רמה 6',
        level7: 'רמה 7',
        level8: 'רמה 8',
    },
    barcodeRotationLabel: 'סיבוב',
    barcodeRotation: {
        rotationNone: 'ללא',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['id-ID'] = {
    barcodeType: 'Jenis Simbologi',
    barcodeValue: 'Teks',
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
    toolTip: {
        requirements: 'Tampilkan jenis barcode apa pun.',
        description: 'Menampilkan barcode.',
        title: 'QRBarcode'
    },
    correctionLabel: 'Tingkat Koreksi',
    qrcodeCorrectionLevel: {
        low: 'Rendah',
        medium: 'Sedang',
        quartile: 'Kuartil',
        high: 'Tinggi'
    },
    pdf417CorrectionLevel: {
        auto: 'Otomatis',
        level0: 'Level0',
        level1: 'Level1',
        level2: 'Level2',
        level3: 'Level3',
        level4: 'Level4',
        level5: 'Level5',
        level6: 'Level6',
        level7: 'Level7',
        level8: 'Level8',
    },
    barcodeRotationLabel: 'Rotasi',
    barcodeRotation: {
        rotationNone: 'Tidak Ada',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['hu-HU'] = {
    barcodeType: 'Vonalkód típusa',
    barcodeValue: 'Szöveg',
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
    toolTip: {
        requirements: 'Bármilyen vonalkódtípus megjelenítése.',
        description: 'Vonalkódok megjelenítése.',
        title: 'QR-kód'
    },
    correctionLabel: 'Hibajavítási szint',
    qrcodeCorrectionLevel: {
        low: 'Alacsony',
        medium: 'Közepes',
        quartile: 'Negyedes',
        high: 'Magas'
    },
    pdf417CorrectionLevel: {
        auto: 'Automatikus',
        level0: '0. szint',
        level1: '1. szint',
        level2: '2. szint',
        level3: '3. szint',
        level4: '4. szint',
        level5: '5. szint',
        level6: '6. szint',
        level7: '7. szint',
        level8: '8. szint'
    },
    barcodeRotationLabel: 'Elforgatás',
    barcodeRotation: {
        rotationNone: 'Nincs',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['ja-JP'] = {
    barcodeType: 'シンボロジータイプ',
    barcodeValue: 'テキスト',
    textVisibility: 'テキストの表示',
    autoScale: {
        autoScaleLabel: '自動スケール',
        autoScaleCategaroy: {
            default: 'デフォルト',
            enable: '有効',
            disable: '無効'
        }
    },
    categoryBasicSettings: '基本設定',
    toolTip: {
        requirements: 'すべてのバーコードタイプを表示します。',
        description: 'バーコードを表示します。',
        title: 'QRバーコード'
    },
    correctionLabel: '訂正レベル',
    qrcodeCorrectionLevel: {
        low: '低',
        medium: '中',
        quartile: '四分位',
        high: '高'
    },
    pdf417CorrectionLevel: {
        auto: '自動',
        level0: 'レベル0',
        level1: 'レベル1',
        level2: 'レベル2',
        level3: 'レベル3',
        level4: 'レベル4',
        level5: 'レベル5',
        level6: 'レベル6',
        level7: 'レベル7',
        level8: 'レベル8',
    },
    barcodeRotationLabel: '回転',
    barcodeRotation: {
        rotationNone: 'なし',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['lv-LV'] = {
    barcodeType: 'Simboloģijas tips',
    barcodeValue: 'Teksts',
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
    toolTip: {
        requirements: 'Attēlo jebkura veida svītrkodu.',
        description: 'Parāda svītrkodus.',
        title: 'QR svītrkods'
    },
    correctionLabel: 'Kļūdu korekcijas līmenis',
    qrcodeCorrectionLevel: {
        low: 'Zems',
        medium: 'Vidējs',
        quartile: 'Kvartile',
        high: 'Augsts'
    },
    pdf417CorrectionLevel: {
        auto: 'Automātiski',
        level0: '0. līmenis',
        level1: '1. līmenis',
        level2: '2. līmenis',
        level3: '3. līmenis',
        level4: '4. līmenis',
        level5: '5. līmenis',
        level6: '6. līmenis',
        level7: '7. līmenis',
        level8: '8. līmenis',
    },
    barcodeRotationLabel: 'Pagriešana',
    barcodeRotation: {
        rotationNone: 'Nav',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['pt-PT'] = {
    barcodeType: 'Tipo de simbologia',
    barcodeValue: 'Texto',
    textVisibility: 'Visibilidade do texto',
    autoScale: {
        autoScaleLabel: 'Escala automática',
        autoScaleCategaroy: {
            default: 'Padrão',
            enable: 'Ativar',
            disable: 'Desativar'
        }
    },
    categoryBasicSettings: 'Configurações básicas',
    toolTip: {
        requirements: 'Exibe qualquer tipo de código de barras.',
        description: 'Exibe os códigos de barras.',
        title: 'Código QR'
    },
    correctionLabel: 'Nível de correção',
    qrcodeCorrectionLevel: {
        low: 'Baixo',
        medium: 'Médio',
        quartile: 'Quartil',
        high: 'Alto'
    },
    pdf417CorrectionLevel: {
        auto: 'Automático',
        level0: 'Nível0',
        level1: 'Nível1',
        level2: 'Nível2',
        level3: 'Nível3',
        level4: 'Nível4',
        level5: 'Nível5',
        level6: 'Nível6',
        level7: 'Nível7',
        level8: 'Nível8',
    },
    barcodeRotationLabel: 'Rotação',
    barcodeRotation: {
        rotationNone: 'Nenhuma',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['ru-RU'] = {
    barcodeType: 'Тип символики',
    barcodeValue: 'Текст',
    textVisibility: 'Отображение текста',
    autoScale: {
        autoScaleLabel: 'Автоматическое масштабирование',
        autoScaleCategaroy: {
            default: 'По умолчанию',
            enable: 'Включить',
            disable: 'Отключить'
        }
    },
    categoryBasicSettings: 'Основные настройки',
    toolTip: {
        requirements: 'Отображает любой тип штрихкода.',
        description: 'Отображает штрихкоды.',
        title: 'QR-код'
    },
    correctionLabel: 'Уровень коррекции',
    qrcodeCorrectionLevel: {
        low: 'Низкий',
        medium: 'Средний',
        quartile: 'Квартиль',
        high: 'Высокий'
    },
    pdf417CorrectionLevel: {
        auto: 'Авто',
        level0: 'Уровень0',
        level1: 'Уровень1',
        level2: 'Уровень2',
        level3: 'Уровень3',
        level4: 'Уровень4',
        level5: 'Уровень5',
        level6: 'Уровень6',
        level7: 'Уровень7',
        level8: 'Уровень8',
    },
    barcodeRotationLabel: 'Вращение',
    barcodeRotation: {
        rotationNone: 'Нет',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['th-TH'] = {
    barcodeType: 'ประเภทสัญลักษณ์',
    barcodeValue: 'ข้อความ',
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
    toolTip: {
        requirements: 'แสดงบาร์โค้ดได้ทุกประเภท',
        description: 'แสดงผลบาร์โค้ด',
        title: 'บาร์โค้ด QR'
    },
    correctionLabel: 'ระดับการแก้ไขข้อผิดพลาด',
    qrcodeCorrectionLevel: {
        low: 'ต่ำ',
        medium: 'ปานกลาง',
        quartile: 'ควอไทล์',
        high: 'สูง'
    },
    pdf417CorrectionLevel: {
        auto: 'อัตโนมัติ',
        level0: 'ระดับ 0',
        level1: 'ระดับ 1',
        level2: 'ระดับ 2',
        level3: 'ระดับ 3',
        level4: 'ระดับ 4',
        level5: 'ระดับ 5',
        level6: 'ระดับ 6',
        level7: 'ระดับ 7',
        level8: 'ระดับ 8',
    },
    barcodeRotationLabel: 'การหมุน',
    barcodeRotation: {
        rotationNone: 'ไม่มี',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['zh-Hans'] = {
    barcodeType: '符号类型',
    barcodeValue: '文本',
    textVisibility: '文本可见性',
    autoScale: {
        autoScaleLabel: '自动缩放',
        autoScaleCategaroy: {
            default: '默认',
            enable: '启用',
            disable: '禁用'
        }
    },
    categoryBasicSettings: '基本设置',
    toolTip: {
        requirements: '显示任何条码类型。',
        description: '显示条码。',
        title: '二维码'
    },
    correctionLabel: '纠错级别',
    qrcodeCorrectionLevel: {
        low: '低',
        medium: '中',
        quartile: '四分位',
        high: '高'
    },
    pdf417CorrectionLevel: {
        auto: '自动',
        level0: '级别0',
        level1: '级别1',
        level2: '级别2',
        level3: '级别3',
        level4: '级别4',
        level5: '级别5',
        level6: '级别6',
        level7: '级别7',
        level8: '级别8',
    },
    barcodeRotationLabel: '旋转',
    barcodeRotation: {
        rotationNone: '无',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['zh-Hant'] = {
    barcodeType: '符號類型',
    barcodeValue: '文字',
    textVisibility: '文字可見性',
    autoScale: {
        autoScaleLabel: '自動縮放',
        autoScaleCategaroy: {
            default: '預設',
            enable: '啟用',
            disable: '停用'
        }
    },
    categoryBasicSettings: '基本設定',
    toolTip: {
        requirements: '顯示任何條碼類型。',
        description: '顯示條碼。',
        title: '二維碼'
    },
    correctionLabel: '糾錯等級',
    qrcodeCorrectionLevel: {
        low: '低',
        medium: '中',
        quartile: '四分位',
        high: '高'
    },
    pdf417CorrectionLevel: {
        auto: '自動',
        level0: '等級0',
        level1: '等級1',
        level2: '等級2',
        level3: '等級3',
        level4: '等級4',
        level5: '等級5',
        level6: '等級6',
        level7: '等級7',
        level8: '等級8'
    },
    barcodeRotationLabel: '旋轉',
    barcodeRotation: {
        rotationNone: '無',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['cs-CZ'] = {
    barcodeType: 'Typ symbologie',
    barcodeValue: 'Text',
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
    toolTip: {
        requirements: 'Zobrazit libovolný typ čárového kódu.',
        description: 'Zobrazí čárové kódy.',
        title: 'QR kód'
    },
    correctionLabel: 'Úroveň korekce',
    qrcodeCorrectionLevel: {
        low: 'Nízká',
        medium: 'Střední',
        quartile: 'Kvartil',
        high: 'Vysoká'
    },
    pdf417CorrectionLevel: {
        auto: 'Automaticky',
        level0: 'Úroveň 0',
        level1: 'Úroveň 1',
        level2: 'Úroveň 2',
        level3: 'Úroveň 3',
        level4: 'Úroveň 4',
        level5: 'Úroveň 5',
        level6: 'Úroveň 6',
        level7: 'Úroveň 7',
        level8: 'Úroveň 8'
    },
    barcodeRotationLabel: 'Rotace',
    barcodeRotation: {
        rotationNone: 'Žádná',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['et-EE'] = {
    barcodeType: 'Sümboolika tüüp',
    barcodeValue: 'Tekst',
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
    toolTip: {
        requirements: 'Kuvab mis tahes vöötkoodi tüübi.',
        description: 'Kuvab vöötkoodid.',
        title: 'QR-kood'
    },
    correctionLabel: 'Parandustase',
    qrcodeCorrectionLevel: {
        low: 'Madal',
        medium: 'Keskmine',
        quartile: 'Kvartiil',
        high: 'Kõrge'
    },
    pdf417CorrectionLevel: {
        auto: 'Automaatne',
        level0: 'Tase 0',
        level1: 'Tase 1',
        level2: 'Tase 2',
        level3: 'Tase 3',
        level4: 'Tase 4',
        level5: 'Tase 5',
        level6: 'Tase 6',
        level7: 'Tase 7',
        level8: 'Tase 8'
    },
    barcodeRotationLabel: 'Pööramine',
    barcodeRotation: {
        rotationNone: 'Puudub',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['ko-KR'] = {
    barcodeType: '심볼로지 유형',
    barcodeValue: '텍스트',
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
    toolTip: {
        requirements: '모든 바코드 유형을 표시합니다.',
        description: '바코드를 표시합니다.',
        title: 'QR 바코드'
    },
    correctionLabel: '오류 정정 수준',
    qrcodeCorrectionLevel: {
        low: '낮음',
        medium: '보통',
        quartile: '쿼타일',
        high: '높음'
    },
    pdf417CorrectionLevel: {
        auto: '자동',
        level0: '레벨 0',
        level1: '레벨 1',
        level2: '레벨 2',
        level3: '레벨 3',
        level4: '레벨 4',
        level5: '레벨 5',
        level6: '레벨 6',
        level7: '레벨 7',
        level8: '레벨 8',
    },
    barcodeRotationLabel: '회전',
    barcodeRotation: {
        rotationNone: '없음',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
EJQRBarcode.Locale['nb-NO'] = {
    barcodeType: 'Symbolologitype',
    barcodeValue: 'Tekst',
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
    toolTip: {
        requirements: 'Vis enhver strekkodetype.',
        description: 'Viser strekkodene.',
        title: 'QR-strekkode'
    },
    correctionLabel: 'Korrigeringsnivå',
    qrcodeCorrectionLevel: {
        low: 'Lav',
        medium: 'Middels',
        quartile: 'Kvartil',
        high: 'Høy'
    },
    pdf417CorrectionLevel: {
        auto: 'Auto',
        level0: 'Nivå0',
        level1: 'Nivå1',
        level2: 'Nivå2',
        level3: 'Nivå3',
        level4: 'Nivå4',
        level5: 'Nivå5',
        level6: 'Nivå6',
        level7: 'Nivå7',
        level8: 'Nivå8',
    },
    barcodeRotationLabel: 'Rotasjon',
    barcodeRotation: {
        rotationNone: 'Ingen',
        rotate90degrees: '90',
        rotate180degrees: '180',
        rotate270degrees: '270'
    }
};
