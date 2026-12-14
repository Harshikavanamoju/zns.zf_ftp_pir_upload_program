// /*
//  * Copyright (C) 2009-2024 SAP SE or an SAP affiliate company. All rights reserved.
//  */
// sap.ui.define([
// 	"sap/i2d/mpe/lib/aors1/MRPAOR/AORHandler",
// 	"sap/ui/core/routing/HashChanger",
// 	"sap/m/MessageBox",
// 	"sap/ui/unified/FileUploaderParameter",
// 	"sap/ui/model/Filter",
// 	"zns/zf_ftp/pir_upload_program/formatter/Formatter"
	
	
// ], function (
// 	AORHandler,
// 	HashChanger, MessageBox, FileUploaderParameter, Filter, Formatter) {
// 	"use strict";
// 	var sAppId;
// 	// var bSelAll;
// 	// var bSelAllNxt;
// 	var oMaterialTable;
// 	var that;
// 	var bUpload;
// 	var btnUpload;
// 	var bErr;
// 	var bInit;
// 	return sap.ui.controller("zns.zf_ftp.pir_upload_program.ext.controller.ListReportExt", {
// 		_formatter: Formatter,
// 		onInit: function (oEvent) {

// 			that = this;
// 			bInit = false;
// 			this._oAORHandler = AORHandler;
// 			this._oAORHandler.setController(this);
// 			this._oAORHandler.addUserMenuOption();

// 			var oEventBus = sap.ui.getCore().getEventBus();
// 			oEventBus.subscribe("sap.i2d.mpe.lib.aors1", "MRP_AoR_changed", this._onAORChanged, this);

// 			this.getOwnerComponent().getModel().attachRequestFailed(this._oAORHandler.onAORRequestError.bind(this._oAORHandler));

// 			var i18nModel = new sap.ui.model.resource.ResourceModel({
// 				bundleName: "zns.zf_ftp.pir_upload_program.i18n.i18n"
// 			});
// 			this.getView().setModel(i18nModel, "i18n");

// 			// var bSelAll = true;
// 			sAppId = oEvent.getParameter("id");
// 			var oBundle = that.getView().getModel("i18n").getResourceBundle();
// 			// var oAppCtx = sap.ui.getCore().AppContext;

// 			var idGo =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-btnGo";
// 			var oGo = sap.ui.getCore().byId(idGo);
// 			/*			oGo.attachBrowserEvent("mousedown", function (oEvt) {
// 							var oAppCtx = sap.ui.getCore().AppContext;
// 							var arrRemoveItems;
// 							if (oAppCtx) {
// 								if (oAppCtx.arrRemoveItems) {
// 									arrRemoveItems = oAppCtx.arrRemoveItems;
// 									if (arrRemoveItems.length > 0) {
// 										var sMatTableId =
// 											"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
// 										var oMatTable = sap.ui.getCore().byId(sMatTableId);
// 										for (var count = 0; count < arrRemoveItems.length; count++) {
// 											var oItem = arrRemoveItems[count];
// 											oMatTable.addItem(oItem);
// 										}
// 										oMatTable.setGrowingThreshold(50);

// 										var label =
// 											"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReport-header";
// 										var oLabel = sap.ui.getCore().byId(label);

// 										var materialHeaderText = oBundle.getText("MaterialHeaderText") + "(" + oMatTable.getItems().length + ")";

// 										oLabel.setText(materialHeaderText);
// 									}
// 						arrRemoveItems = [];
// 						oAppCtx.arrRemoveItems = [];
// 					}
// 					var sEditPIRId = sAppId + "--idEditButton";
// 					var oEditPIR = sap.ui.getCore().byId(sEditPIRId);
// 					var editButtonText = oBundle.getText("NavigationButtonTextEdit");
// 					oEditPIR.setText(editButtonText);
// 				}
// 			});*/


// 			//var oHashChanger = HashChanger.getInstance();
// 		//	oHashChanger.init();
// 			// oHashChanger.attachEvent("hashChanged", function (oEvent1) {

// 			// 	//var newHash = oEvent.getParameter("newHash");
// 			// 	//var sHash = newHash.substring(0, 15);
// 			// 	//var sConst = '?sap-iapp-state';

// 			// 	that.updateTableData();

// 			// });

// 			oMaterialTable = sap.ui.getCore().byId(sAppId + "--responsiveTable");

// 			oMaterialTable.setMode("MultiSelect");
// 			// var pirSmartTable = sap.ui.getCore().byId(sAppId + "--listReport");

// 			// var oBundle = this.getView().getModel("i18n").getResourceBundle();

// 			var sEditPIRId = sAppId + "--idEditButton";
// 			var pirButton = this.byId(sEditPIRId);
// 			pirButton.setType(sap.m.ButtonType.Emphasized);
// 			pirButton.setTooltip(oBundle.getText("NavigationButtonToolTipEdit"));

// 			var sUploadPIRId = sAppId + "--idUploadButton";
// 			var uploadButton = this.byId(sUploadPIRId);
// 			uploadButton.setTooltip(oBundle.getText("UploadandEditButtonToolTip"));

// 			var sCreatePIRId = sAppId + "--idCreateButton";
// 			var createButton = this.byId(sCreatePIRId);

// 			createButton.setTooltip(oBundle.getText("CreateButtonToolTip"));

// 			var errorMessageButtonId = sAppId + "--ErrorLogButton";
// 			var errorMessageButton = this.byId(errorMessageButtonId);
// 			errorMessageButton.setType(sap.m.ButtonType.Emphasized);
// 			errorMessageButton.setTooltip(oBundle.getText("UploadErrorMessageButtonToolTip"));

// 			if (oMaterialTable) {
// 				oMaterialTable.attachSelectionChange(this.rowSelectionChange);
// 				oMaterialTable.attachUpdateFinished(this.onUpdate);
// 			}

// 			var fId = sAppId + "--listReportFilter";

// 			var oFilter = sap.ui.getCore().byId(fId);

// 			oFilter.attachFilterChange(function () {
// 				var oAppCtx = sap.ui.getCore().AppContext;

// 				var sFooterId = sAppId + "--template::FooterToolbar";
// 				var oFooter = sap.ui.getCore().byId(sFooterId);

// 				var mrpId = sAppId + "--listReportFilter-filterItemControl_BASIC-MRPArea";
// 				var oMrp = sap.ui.getCore().byId(mrpId);

// 				var sMatTableId =
// 					"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
// 				var oMatTable = sap.ui.getCore().byId(sMatTableId);

// 				if (oAppCtx) {
// 					if (oAppCtx.UploadFlag) {
// 						if (bUpload) {
// 							if (btnUpload === false) {

// 								oAppCtx.UploadFlag = false;
// 								bUpload = false;

// 								oMatTable.setGrowingThreshold(50);
// 								var oMatCombo = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Product");

// 								oMatCombo.removeAllTokens();

// 								if (oMrp) {
// 									oMrp.removeAllTokens();
// 								}

// 								if (oFooter) {
// 									oFooter.setVisible(false);
// 								}
// 							}
// 						} else {
// 							if (oFooter) {
// 								oFooter.setVisible(false);

// 							}

// 						}
// 					}
// 				}
// 			});

// 			that.getUploadNavigationKeys();

// 			this.getView().byId("listReport").setProperty("useExportToExcel", true);

// 		},

// 		onInitSmartFilterBarExtension: function (oEvent) {
// 			var oSmartFilterBar = oEvent.getSource();
// 			if (oSmartFilterBar instanceof sap.ui.comp.smartfilterbar.SmartFilterBar) {
// 				this._getCustomVariant(oSmartFilterBar);
// 				that._setCustomVariant(oSmartFilterBar);
// 				this.setDefaultFilter();
// 			}
// 		},

// 		_getCustomVariant: function (oSmartFilterBar) {

// 			oSmartFilterBar.attachAfterVariantLoad(function (oData) {

// 				var oFilterData = this.getFilterData();
// 				var oCustomFieldData = oFilterData["_CUSTOM"];

// 				var oCustomFieldAccCurentpdrange = this.getControlByKey("AccCurentpdrange");
// 				var oCustomFieldAccLastpdrange = this.getControlByKey("AccLastPeriodRange");
// 				var oCustomFieldPeriodIndicator = this.getControlByKey("PeriodIndicator");
// 				var oCustomFieldReachmonth = this.getControlByKey("Reachmonth");
// 				var oCustomFieldReachweek = this.getControlByKey("Reachweek");

// 				oCustomFieldAccCurentpdrange.setSelectedKeys(oCustomFieldData.accu);
// 				oCustomFieldAccLastpdrange.setSelectedKeys(oCustomFieldData.accuLast);
// 				oCustomFieldPeriodIndicator.setSelectedKey(oCustomFieldData.period);
// 				oCustomFieldReachmonth.setSelectedKey(oCustomFieldData.month);
// 				oCustomFieldReachweek.setSelectedKey(oCustomFieldData.week);
// 			});
// 		},

// 		_setCustomVariant: function (oSmartFilterBar) {

// 			oSmartFilterBar.attachBeforeVariantFetch(function (oData) {

// 				var oCustomFieldAccCurentpdrange = this.getControlByKey("AccCurentpdrange");
// 				var oCustomFieldAccLastpdrange = this.getControlByKey("AccLastPeriodRange");
// 				var oCustomFieldPeriodIndicator = this.getControlByKey("PeriodIndicator");
// 				var oCustomFieldReachmonth = this.getControlByKey("Reachmonth");
// 				var oCustomFieldReachweek = this.getControlByKey("Reachweek");

// 				oSmartFilterBar.setFilterData({
// 					_CUSTOM: {
// 						accu: oCustomFieldAccCurentpdrange.getSelectedKeys(),
// 						accuLast: oCustomFieldAccLastpdrange.getSelectedKeys(),
// 						period: oCustomFieldPeriodIndicator.getSelectedKey(),
// 						month: oCustomFieldReachmonth.getSelectedKey(),
// 						week: oCustomFieldReachweek.getSelectedKey()
// 					}
// 				});
// 			});
// 		},

// 		updateTableData: function () {

// 			var oAppCtx = sap.ui.getCore().AppContext;
// 			var pageLoaded;

// 			if (!oAppCtx) {
// 				sap.ui.getCore().AppContext = new Object();
// 				oAppCtx = sap.ui.getCore().AppContext;
// 			}

// 			if (oAppCtx.UploadFlag && oAppCtx.back) {
// 				var materialData = oAppCtx.materialPassed;
// 				oAppCtx.UploadFlag = false;
// 				if (oAppCtx.materialPassed.length > 0) {
// 					that._clearFilter();
// 					that.setFilter(materialData);
// 				}
// 			}

// 			if (oAppCtx.ObjectPageData) {
// 				pageLoaded = oAppCtx.ObjectPageData.isPageLoaded;
// 			}
// 			if (pageLoaded) {
// 				if (sap.ui.getCore().byId(
// 						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-btnGo"
// 					) !== undefined) {
// 					sap.ui.getCore().byId(
// 						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-btnGo"
// 					).firePress();
// 				}

// 				if (sap.ui.getCore().byId(
// 						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-filterItemControlHeader_Other-PlndIndepRqmtVersion"
// 					) !== undefined) {
// 					if (sap.ui.getCore().byId(
// 							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-filterItemControlHeader_Other-PlndIndepRqmtVersion"
// 						).getModel() !== undefined) {
// 						sap.ui.getCore().byId(
// 							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-filterItemControlHeader_Other-PlndIndepRqmtVersion"
// 						).getModel().refresh();
// 					}
// 				}

// 				oAppCtx.ObjectPageData.isPageLoaded = false;
// 			}
// 			oAppCtx.back = false;
// 		},

// 		setFilter: function (materialData) {
// 			var arrMat = [];
// 			var arrTokens = [];
// 			var plantArray = [];
// 			var oAppCtx = sap.ui.getCore().AppContext;
// 			var oMatCombo = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Product");
// 			var oPlantCombo = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant");
// 			var oPeriodIndicator = sap.ui.getCore().byId(
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--PeriodIndicator-comboBox"
// 			);
// 			oMatCombo.removeAllTokens();
// 			for (var j = 0; j < materialData.length; j++) {
// 				arrMat.push(materialData[j].materialNumber.trim());

// 			}

// 			for (var i = 0; i < materialData.length; i++) {
// 				plantArray.push(materialData[i].plant.trim());
// 			}
// 			oPlantCombo.setSelectedKeys(plantArray);
// 			oPlantCombo.fireSelectionChange();

// 			arrMat = Array.from(new Set(arrMat));

// 			for (var m = 0; m < arrMat.length; m++) {
// 				var tokens = new sap.m.Token({
// 					key: arrMat[m],
// 					text: arrMat[m]
// 				});
// 				arrTokens.push(tokens);
// 			}
// 			oMatCombo.setTokens(arrTokens);
// 			oMatCombo.fireTokenUpdate(); //adapt filter count issue fix

// 			var Indicator = materialData[0].PeriodType.trim();
// 			// if (Indicator === "W") {
// 			// 	oPeriodIndicator.setSelectedKey("W");
// 			// } else {
// 			// 	oPeriodIndicator.setSelectedKey("M");
// 			// }

// 			if (Indicator === "W") {
//     oPeriodIndicator.setSelectedKey("W");
// } else if (Indicator === "D") {
//     oPeriodIndicator.setSelectedKey("D");
// } else {
//     oPeriodIndicator.setSelectedKey("M");
// }


				 
			

// 			oAppCtx.back = false;
// 			this.goButtonPress();
// 		},

// 		onAfterRendering: function () {

// 			var sFooterId = sAppId + "--template::FooterToolbar";
// 			var oFooter = sap.ui.getCore().byId(sFooterId);
// 			if (!bErr) {
// 				oFooter.setVisible(false);
// 			} else {
// 				oFooter.setVisible(true);
// 			}
// 		},

// 		setDefaultFilter: function () {

// 			var oVersion1Filter = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive");

// 			oVersion1Filter.addDelegate({
// 				onAfterRendering: function (oEvent) {
// 					var oBundle = that.getView().getModel("i18n").getResourceBundle();
// 					var recentlyUsed = oBundle.getText("RecentlyUsed");
// 					var others = oBundle.getText("Others");
// 					var selItemsPlant = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant").getSelectedItems().length;
// 					var plantItems = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant").getItems().length;
// 					var firstPlantItem;
// 					if (selItemsPlant !== 0) {
// 						if (sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant").getSelectedItems()[0].getText() ===
// 							recentlyUsed || sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant").getSelectedItems()[0].getText() ===
// 							others) {
// 							selItemsPlant = 0;
// 						}
// 					}
// 					//note 3484775 - removing presetting plant filter, if no value has been selected

// 					var selItems = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getSelectedItems()
// 						.length;
// 					var activeItems = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()
// 						.length;
// 					var firstVersion1Item;
// 					if (selItems !== 0) {
// 						if (sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getSelectedItems()[0].getText() ===
// 							recentlyUsed || sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getSelectedItems()[
// 								0].getText() === others) {
// 							selItems = 0;
// 						}
// 					}
					
// 					/*note 3484775
// 					  Filter on "Version Active" always needs to be set. Default changed to "Yes" and "No" to initially show all materials with any version.
// 					  As soon as all values are deselected, values "Yes" and "No" are reset on purpose.
// 					*/
// 					if (selItems === 0 && activeItems !== 0) {
// 						if (sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[0].getText() ===
// 							recentlyUsed) {
// 							firstVersion1Item = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
// 								1];

// 						} else if (sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
// 								0].getText() ===
// 							others) {
// 							firstVersion1Item = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
// 								2];
								
// 						} else {
// 							var secondVersion1Item;
// 							firstVersion1Item = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
// 								1];
// 							secondVersion1Item = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
// 								2];
// 						}
						
// 						if (secondVersion1Item === undefined){
// 							sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").setSelectedItems(
// 							firstVersion1Item);
// 							if (firstVersion1Item !== undefined) {
// 								if (firstVersion1Item.getKey() !== undefined) {
// 									sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").setSelectedKeys(
// 										firstVersion1Item.getKey());
// 								}
// 							}
// 							sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").fireSelectionChange({
// 							selectedItem: firstVersion1Item
// 							});
// 						} else {
// 							sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").setSelectedItems([
// 								firstVersion1Item, secondVersion1Item]);
// 									if (firstVersion1Item !== undefined && secondVersion1Item !== undefined) {
// 										if (firstVersion1Item.getKey() !== undefined && secondVersion1Item.getKey() !== undefined) {
// 											sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").setSelectedKeys([
// 											firstVersion1Item.getKey(), secondVersion1Item.getKey()]);
// 										}
// 									}
// 							sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").fireSelectionChange({
// 							selectedItems: [firstVersion1Item, secondVersion1Item]
// 							});
// 						}
// 					}					
// 					sap.ui.getCore().byId(sAppId + "--listReportFilter-btnGo").firePress();
// 				}
// 			}, oVersion1Filter);

// 		},

// 		// _onAORChanged: function _onAORChanged() {
// 		// 	this.extensionAPI.refreshTable();
// 		// 	var AppId = this.getView().getId();
// 		// 	var plantFilter = this.getView().byId(AppId + "--listReportFilter-filterItemControl_BASIC-Plant");

// 		// 	plantFilter.getModel().refresh();
// 		// 	plantFilter.refreshAggregation("items");

// 		// 	plantFilter.clearSelection();
// 		// },

// 		onExit: function onExit() {
// 			var oEventBus = sap.ui.getCore().getEventBus();
// 			// oEventBus.unsubscribe("sap.i2d.mpe.lib.aors1", "MRP_AoR_changed", this._onAORChanged, this);
// 			// this._oAORHandler.destroy();
// 			// this._oAORHandler = null;
// 		},

// 		onUpdate: function (oEvent) {

// 			var oBundle = that.getView().getModel("i18n").getResourceBundle();
// 			if (!bInit) {
// 				var idGo =
// 					"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-btnGo";
// 				var oGo = sap.ui.getCore().byId(idGo);
// 				/*				oGo.attachBrowserEvent("mousedown", function (oEvt) {
// 									var oAppCtx = sap.ui.getCore().AppContext;
// 									var arrRemoveItems;
// 									if (oAppCtx) {
// 										if (oAppCtx.arrRemoveItems) {
// 											arrRemoveItems = oAppCtx.arrRemoveItems;
// 											if (arrRemoveItems.length > 0) {
// 												var sMatTableId =
// 													"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
// 												var oMatTable = sap.ui.getCore().byId(sMatTableId);
// 												for (var count = 0; count < arrRemoveItems.length; count++) {
// 													var oItem = arrRemoveItems[count];
// 													oMatTable.addItem(oItem);
// 												}
// 												oMatTable.setGrowingThreshold(50);

// 												var label =
// 													"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReport-header";
// 												var oLabel = sap.ui.getCore().byId(label);

// 												var materialHeaderText = oBundle.getText("MaterialHeaderText") + "(" + oMatTable.getItems().length + ")";

// 												oLabel.setText(materialHeaderText);

// 											}

// 							arrRemoveItems = [];
// 							oAppCtx.arrRemoveItems = [];
// 						}
// 						var sEditPIRId = sAppId + "--idEditButton";
// 						var oEditPIR = sap.ui.getCore().byId(sEditPIRId);
// 						var editButtonText = oBundle.getText("NavigationButtonTextEdit");
// 						oEditPIR.setText(editButtonText);
// 					}
// 				});*/

// 			}

// 			bInit = true;

// 			var oAppCtx = sap.ui.getCore().AppContext;
// 			var oTable = sap.ui.getCore().byId(sAppId + "--responsiveTable");
// 			// var oBundle = that.getView().getModel("i18n").getResourceBundle();

// 			var sEditPIRId = sAppId + "--idEditButton";
// 			var oEditPIR = sap.ui.getCore().byId(sEditPIRId);

// 			var sCreatePIRId = sAppId + "--idCreateButton";
// 			var oCreatePIR = sap.ui.getCore().byId(sCreatePIRId);

// 			if (oAppCtx) {
// 				if (oAppCtx.materialPassed) {
// 					var materialPassed = oAppCtx.materialPassed;
// 				}
// 			}
// 			// var iMaxLimit = 50;
// 			var found = false;
// 			var remvMat = [];
// 			var sMatTableId =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
// 			var oMatTable = sap.ui.getCore().byId(sMatTableId);
// 			var editButtonText;
// 			if (oTable.getSelectedItems().length === 1) {
// 				oCreatePIR.setEnabled(true);
// 				oEditPIR.setEnabled(true);
// 				editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getSelectedItems().length + ")";
// 			} else if (oTable.getSelectedItems().length > 1) {
// 				oCreatePIR.setEnabled(false);
// 				oEditPIR.setEnabled(true);
// 				editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getSelectedItems().length + ")";
// 			} else {
// 				oCreatePIR.setEnabled(false);
// 				oEditPIR.setEnabled(false);
// 				editButtonText = oBundle.getText("NavigationButtonTextEdit");
// 			}
// 			if (oAppCtx) {

// 				var oUpldFlg = oAppCtx.UploadFlag;
// 				if (oUpldFlg === true) {
// 					if (materialPassed.length > 0) {
// 						if (oMatTable) {
// 							oMatTable.setGrowingThreshold(999999);
// 						}
// 					}
// 				} else {
// 					if (oMatTable) {

// 						oMatTable.setGrowingThreshold(50);
// 						// var editButtonText;

// 						if (oTable.getSelectedItems().length === 1) {
// 							oCreatePIR.setEnabled(true);
// 							oEditPIR.setEnabled(true);
// 							editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getSelectedItems().length + ")";
// 						} else if (oTable.getSelectedItems().length > 1) {
// 							oCreatePIR.setEnabled(false);
// 							oEditPIR.setEnabled(true);
// 							editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getSelectedItems().length + ")";
// 						} else {
// 							oCreatePIR.setEnabled(false);
// 							oEditPIR.setEnabled(false);
// 							editButtonText = oBundle.getText("NavigationButtonTextEdit");
// 						}

// 						oEditPIR.setText(editButtonText);

// 						bErr = false;
// 					}
// 				}

// 				if (oAppCtx.UploadFlag) {

// 					var arr = oTable.getItems();

// 					if (materialPassed.length > 0) {
// 						for (var j = 0; j < arr.length; j++) {

// 							var tProductId = arr[j].getBindingContext().getProperty("Product");
// 							var tPlant = arr[j].getBindingContext().getProperty("Plant");
// 							var tMrparea = arr[j].getBindingContext().getProperty("MRPArea");
// 							var tVersion = arr[j].getBindingContext().getProperty("PlndIndepRqmtVersion");
// 							var tReqType = arr[j].getBindingContext().getProperty("PlndIndepRqmtType");

// 							var tReqPlan = arr[j].getBindingContext().getProperty("RequirementPlan");
// 							var tReqSeg = arr[j].getBindingContext().getProperty("RequirementSegment");

// 							found = false;
// 							for (var i = 0; i < materialPassed.length; i++) {
// 								var pProductId = materialPassed[i].materialNumber;
// 								var pPlant = materialPassed[i].plant;
// 								var pMrparea = materialPassed[i].mrpArea;
// 								var pVersion = materialPassed[i].version;
// 								var pReqType = materialPassed[i].ReqType;

// 								var pReqPlan = materialPassed[i].ReqPlan;
// 								var pReqSeg = materialPassed[i].ReqSeg;

// 								if ((pProductId === tProductId) &&
// 									(pPlant === tPlant) &&
// 									(pMrparea === tMrparea) &&
// 									(pVersion === tVersion) &&
// 									(tReqType === pReqType) &&
// 									(tReqPlan === pReqPlan) &&
// 									(tReqSeg === pReqSeg)) {
// 									found = true;
// 									arr[j].setSelected(true);
// 									break;
// 								}
// 							}
// 							if (found === false) {
// 								remvMat.push(arr[j]);
// 							}

// 							var label =
// 								"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReport-header";
// 							var oLabel = sap.ui.getCore().byId(label);
// 							oLabel.setText("Materials(" + oTable.getItems().length + ")");

// 						}

// 						var arrRemoveItems = [];

// 						for (var k = 0; k < remvMat.length; k++) {
// 							oTable.removeItem(remvMat[k]);
// 							arrRemoveItems.push(remvMat[k]);
// 						}

// 						oAppCtx.arrRemoveItems = arrRemoveItems;
// 						arrRemoveItems = [];

// 						var labl =
// 							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReport-header";
// 						var oLabl = sap.ui.getCore().byId(labl);
// 						oLabl.setText("Materials(" + oTable.getItems().length + ")");

// 						var editPIRButtonText;

// 						if (oTable.getItems().length === 1) {
// 							oCreatePIR.setEnabled(true);
// 							oEditPIR.setEnabled(true);
// 							editPIRButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getItems().length + ")";
// 						} else if (oTable.getItems().length > 1) {
// 							oCreatePIR.setEnabled(false);
// 							oEditPIR.setEnabled(true);
// 							editPIRButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getItems().length + ")";
// 						} else {
// 							oCreatePIR.setEnabled(false);
// 							oEditPIR.setEnabled(false);
// 							editPIRButtonText = oBundle.getText("NavigationButtonTextEdit");
// 						}

// 						oEditPIR.setText(editPIRButtonText);
// 					}
// 				}
// 			}

// 			if (oAppCtx) {
// 				if (oAppCtx.UploadFlag && oAppCtx.back) {
// 					bUpload = true;
// 					oAppCtx.UploadFlag = false;
// 					btnUpload = true;
// 				} else if (oAppCtx.CreateFlag) {

// 					oAppCtx.CreateFlag = false;

// 				}
// 			}

// 			for (var r = 0; r < this.getColumns.length; r++) {
// 				if (this.getColumns()[r].getHeader().getText() === "Material") {
// 					this.getColumns()[r].getHeader().setTooltip(oBundle.getText("ColumnHeaderMaterial"));
// 					break;
// 				}
// 			}

// 		},

// 		rowSelectionChange: function (oEvent) {
// 			var oBundle = that.getView().getModel("i18n").getResourceBundle();
// 			oMaterialTable = sap.ui.getCore().byId(oEvent.getParameter("id"));

// 			var sEditPIRId = sAppId + "--idEditButton";
// 			var sCreatePIRId = sAppId + "--idCreateButton";

// 			var oEditPIR = sap.ui.getCore().byId(sEditPIRId);
// 			var oCreatePIR = sap.ui.getCore().byId(sCreatePIRId);

// 			if (oMaterialTable) {
// 				var oTable = oEvent.getSource(),
// 					selectedRows = oTable.getSelectedItems(),
// 					editButtonText;

// 				if (selectedRows.length === 1) {
// 					oCreatePIR.setEnabled(true);
// 					oEditPIR.setEnabled(true);
// 					editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + selectedRows.length + ")";
// 					oEditPIR.setText(editButtonText);
// 				} else if (selectedRows.length > 1) {
// 					oCreatePIR.setEnabled(false);
// 					oEditPIR.setEnabled(true);
// 					editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + selectedRows.length + ")";
// 					oEditPIR.setText(editButtonText);
// 				} else {
// 					oCreatePIR.setEnabled(false);
// 					oEditPIR.setText(oBundle.getText("NavigationButtonTextEdit"));
// 					oEditPIR.setEnabled(false);
// 				}
// 			}
// 		},
// 		uploadfrag: function () {

// 			var fileUpload = sap.ui.getCore().byId("idfileUploaderer");

// 			if (fileUpload) {
// 				fileUpload.setValue("");
// 			}

// 			if (!this._oDialog1) {
// 				this._oDialog1 = sap.ui.xmlfragment("zns.zf_ftp.pir_upload_program.ext.fragment.upload", this);

// 				this.getView().addDependent(this._oDialog1);
// 			}
// 			this._oDialog1.getBeginButton().setEnabled(false);
// 			this._oDialog1.getContent()[0].getContent()[1].getItems()[0].oBrowse.setText("Browse");
// 			return this._oDialog1;
// 		},
// 		onClickUpload: function () {
// 			this.uploadfrag().open();
// 		},
// 		handleValueChange: function (oEvent) {
// 			if (oEvent.getParameter("newValue") !== "") {
// 				this._oDialog1.getBeginButton().setEnabled(true);
// 			} else {
// 				this._oDialog1.getBeginButton().setEnabled(false);
// 			}
// 		},

// 		fileSizepopup: function (oEvent) {

// 			var oBundle = that.getView().getModel("i18n").getResourceBundle();
// 			var ErrorMsg = oBundle.getText("FileSizeErrorMsg");
// 			var ErrorMsg1 = oBundle.getText("FileSizeErrorMsg1");
// 			var ErrorHeader = oBundle.getText("ErrorFileSizeMsgHeader");
// 			var fSize = oEvent.getParameter("fileSize");
// 			var roundedFilesize = fSize.toFixed(2);
// 			MessageBox.show(ErrorMsg + roundedFilesize + ErrorMsg1, "ERROR", ErrorHeader);
// 		},

// 		uploadComplete1: function (oEvent) {

// 			oEvent.getSource().destroyHeaderParameters();
// 			var sResponse = oEvent.getParameter("response").split("'")[1];
// 			if (sResponse) {

// 				if (sResponse === "1" || sResponse === "Success") {
// 					that.onUploaded();

// 				} else {
// 					var oBundle = this.getView().getModel("i18n").getResourceBundle();
// 					sap.ui.core.BusyIndicator.hide();
// 					var virusmessage = oBundle.getText("UploadvirusMessage");
// 					sap.m.MessageBox.error(
// 						virusmessage, {
// 							onClose: function (sAction) {

// 							}
// 						}
// 					);
// 				}
// 			}
// 		},
// 		onUploadPressed: function () {

// 			var oFileUploader = sap.ui.getCore().byId("idfileUploaderer");
// 			this.sUrl = this.getOwnerComponent().getModel("pirModel").sServiceUrl;
// 			this.sUrl1 = this.getOwnerComponent().getModel("pirModel");

// 			if (oFileUploader.getValue() === "") {
// 				return;
// 			}

// 			sap.ui.core.BusyIndicator.show(0);

// 			var sToken = this.sUrl1.getSecurityToken();
// 			var oHeaderParameter = new FileUploaderParameter({
// 				name: "X-CSRF-Token",
// 				value: sToken
// 			});

// 			oFileUploader.addHeaderParameter(oHeaderParameter);
// 			oFileUploader.setSendXHR(true);
// 			oFileUploader.setUploadUrl(this.sUrl + "/Excel_Upload ");
// 			oFileUploader.upload(true);

// 		},

// 		_clearFilter: function () {

// 			var fId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter";
// 			var oFilterBar = sap.ui.getCore().byId(fId);
// 			oFilterBar.fireClear();

// 			var accuracyId =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--AccCurentpdrange-combobox";
// 			var oAccuracy = sap.ui.getCore().byId(accuracyId);
// 			oAccuracy.clearSelection();

// 			var lastPeriodAccuracyId =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--AccLastPeriodRange-combobox";
// 			var oLastPeriodAccuracy = sap.ui.getCore().byId(lastPeriodAccuracyId);
// 			oLastPeriodAccuracy.clearSelection();

// 			var periodIndicatorId =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--PeriodIndicator-comboBox";
// 			var oP = sap.ui.getCore().byId(periodIndicatorId);
// 			oP.clearSelection();

// 			var reachId =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--ReachComboBoxm";
// 			var oReach = sap.ui.getCore().byId(reachId);
// 			if (oReach) {
// 				oReach.clearSelection();
// 				oReach.setSelectedKey("");
// 			}

// 			var weekReachId =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--ReachComboBoxw";
// 			var oReachWeek = sap.ui.getCore().byId(weekReachId);
// 			if (oReachWeek) {
// 				oReachWeek.clearSelection();
// 				oReachWeek.setSelectedKey("");
// 			}

// 		},
// 		onUploaded: function () {
// 			var fileUpload = sap.ui.getCore().byId("idfileUploaderer");
// 			fileUpload.setValueState(sap.ui.core.ValueState.None);
// 			if (fileUpload.getValue()) {
// 				var oAppCtx = sap.ui.getCore().AppContext;
// 				if (!oAppCtx) {
// 					sap.ui.getCore().AppContext = new Object();
// 					oAppCtx = sap.ui.getCore().AppContext;
// 				}
// 				oAppCtx.UploadFlag = true;
// 				that = this;
// 				bErr = false;
// 				var sFooId = sAppId + "--template::FooterToolbar";
// 				var oFoo = sap.ui.getCore().byId(sFooId);
// 				oFoo.setVisible(false);

// 				var sMatTableId =
// 					"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
// 				var oMatTable = sap.ui.getCore().byId(sMatTableId);
// 				if (oMatTable) {
// 					oMatTable.setGrowingThreshold(99999);
// 				}

// 				this.upload = true;
// 				this.oUploadMaterialDetails = [];
// 				this.arrHeader = [];
// 				this.arrColum = [];
// 				that = this;
// 				var rows = [];
// 				oAppCtx.materialPassed = [];

// 				var file = fileUpload.FUEl.files[0];
// 				var reader = new FileReader();
// 				reader.onload = function (e) {

// 					var strCSV = e.target.result;
// 					that.arr = String.fromCharCode.apply(null, new Uint8Array(strCSV));
// 					rows = that.arr.split("\n");

// 				};
// 				reader.readAsText(file.slice(0, 10 * 1024 * 1024));
// 				var delayInMilliSecond = 1000;
// 				setTimeout(function () {
// 					var row1 = reader.result.split("\n");
// 					rows = row1;
// 					var headerVal = rows[0];
// 					var arrHeaderVal = null;

// 					//check if the csv file is comma or semicolon delimiter
// 					if (headerVal.indexOf(";") > -1) {
// 						arrHeaderVal = headerVal.split(";");
// 					} else {
// 						arrHeaderVal = headerVal.split(",");
// 					}

// 					var upldPeriodList = [];
// 					var cuploadHeaderList = [];

// 					for (var i = 0; i < arrHeaderVal.length; i++) {

// 						var headerJson = {};

// 						headerJson.header = arrHeaderVal[i];
// 						headerJson.header = headerJson.header.replace(/[^A-Za-z 0-9 \.,\?""!@#\$%\^&\*\(\)-_=\+;:<>\/\\\|\}\{\[\]`~]*/g, "");
// 						if (headerJson.header === '"MaterialID') {
// 							headerJson.header = headerJson.header.split('"')[1];
// 						}
// 						cuploadHeaderList.push(headerJson.header);
// 						if (headerJson.header === "Material (MRP Area / Version)") {
// 							headerJson.header = "MaterialID";
// 						}
// 						if (i < 9) {
// 							headerJson.Edit = false;
// 						} else {
// 							headerJson.Edit = true;
// 						}

// 						if (i === 4) {
// 							headerJson.Edit = true;
// 						}
// 						if (i >= 9) {
// 							upldPeriodList.push({
// 								"PeriodText": headerJson.header,
// 								"PeriodKey": headerJson.header
// 							});
// 						}
// 						if (i === 9) {
// 							var periodType = headerJson.header.charAt(0);
// 						}
// 						that.arrHeader.push(headerJson);

// 					}

// 					// var dStartDate = new Date();
// 					var aComHeader = [];
// 					var oBundle, ErrorHeader, bBoole, k;
// 					if (that.arrHeader[9]) {
// 						var uploadmonth = that.arrHeader[9].header.split(".")[0];
// 						var dStartYear = that.arrHeader[9].header.split(".")[1];
// 						var dStartMonth = uploadmonth.slice(1) - 1;

// 						// var dEndDate = new Date(parseInt(dStartYear) + 1, dStartMonth);

// 						// var dEndYear = dEndDate.getFullYear();
// 						// var dEndMonth = dEndDate.getMonth();

// 						// var numberOfPeriods;
// 						var oWeek, oYear, arrWeeks = [],
// 							cHeader1;
// 						if (periodType === "M") {
// 							var cHeader = "MaterialID";
// 							var cHeader2 = "Plant";
// 							var cHeader3 = "MRPArea";
// 							var cHeader4 = "Version";
// 							cHeader1 = "VersionActive";
// 							var cHeader5 = "ReqType";
// 							var cHeader6 = "ReqPlan";
// 							var cHeader7 = "ReqSeg";
// 							var cHeader8 = "UoM";
// 							aComHeader.push(cHeader);
// 							aComHeader.push(cHeader2);
// 							aComHeader.push(cHeader3);
// 							aComHeader.push(cHeader4);
// 							aComHeader.push(cHeader5);
// 							aComHeader.push(cHeader1);
// 							aComHeader.push(cHeader6);
// 							aComHeader.push(cHeader7);
// 							aComHeader.push(cHeader8);
// 							++dStartMonth;
// 							var ListPeriodHeader;
// 							for (var y = dStartMonth; y <= 12; y++) {
// 								if (y <= 9) {
// 									ListPeriodHeader = periodType + 0 + y + "." + dStartYear;
// 								} else {
// 									ListPeriodHeader = periodType + y + "." + dStartYear;
// 								}
// 								aComHeader.push(ListPeriodHeader);
// 							}
// 							var dIncreyear = ++dStartYear;
// 							for (var x = 1; x < dStartMonth; x++) {
// 								if (x <= 9) {
// 									ListPeriodHeader = periodType + 0 + x + "." + dIncreyear;
// 								} else {
// 									ListPeriodHeader = periodType + x + "." + dIncreyear;
// 								}

// 								aComHeader.push(ListPeriodHeader);

// 							}
// 						} else if (periodType === "W") {
// 							cHeader1 = "MaterialID";
// 							var cHeader12 = "Plant";
// 							var cHeader13 = "MRPArea";
// 							var cHeader14 = "Version";
// 							var cHeader11 = "VersionActive";
// 							var cHeader15 = "ReqType";
// 							var cHeader16 = "ReqPlan";
// 							var cHeader17 = "ReqSeg";
// 							var cHeader18 = "UoM";
// 							arrWeeks.push(cHeader1);
// 							arrWeeks.push(cHeader12);
// 							arrWeeks.push(cHeader13);
// 							arrWeeks.push(cHeader14);
// 							arrWeeks.push(cHeader15);
// 							arrWeeks.push(cHeader11);
// 							arrWeeks.push(cHeader16);
// 							arrWeeks.push(cHeader17);
// 							arrWeeks.push(cHeader18);
// 							var sOutput;

// 							var weeks = that.arrHeader[9].header.split(".")[0];
// 							var currentweek = weeks.slice(1).replace(/^0+/, "");
// 							var currentyear = that.arrHeader[9].header.split(".")[1];
// 					    	var currentdate = new Date((currentyear),11,31);
// 						    var numberOfweeks = that.getWeekNumber(currentdate);
						
// 							var isLeapYear = numberOfweeks === 53;

// 							for (var l = currentweek; l <= numberOfweeks; l++) {
// 								oWeek = l;
// 								oYear = that.arrHeader[9].header.split(".")[1];
// 								if (oWeek < 10) {
// 									sOutput = "W0" + oWeek + "." + oYear;
// 								} else {
// 									sOutput = "W" + oWeek + "." + oYear;
// 								}
// 								arrWeeks.push(sOutput);
// 							}

// 							if (isLeapYear) {
// 								currentweek = currentweek - 1;
// 							}

// 							for (var m = 1; m < currentweek; m++) {
// 								oWeek = m;
// 								var year = that.arrHeader[9].header.split(".")[1];
// 								oYear = parseInt(year) + 1;
// 								if (oWeek < 10) {
// 									sOutput = "W0" + oWeek + "." + oYear;
// 								} else {
// 									sOutput = "W" + oWeek + "." + oYear;
// 								}
// 								arrWeeks.push(sOutput);
// 							}
// 							aComHeader = [];
// 							aComHeader = arrWeeks;
// 						}

// 						oBundle = that.getView().getModel("i18n").getResourceBundle();
// 						ErrorHeader = oBundle.getText("UploadHeaderNotValid");
// 						for (k = 0; k <= aComHeader.length; k++) {
// 							bBoole = cuploadHeaderList[k] === aComHeader[k];
// 							if (bBoole == 0) {
// 								MessageBox.error(ErrorHeader, {
// 									title: "Error",
// 									onClose: null
// 								});
// 								oAppCtx.UploadFlag = false;
// 								sap.ui.core.BusyIndicator.hide();
// 								return;
// 							}
// 						}
// 						// var arrRows = [];

// 						for (i = 1; i < rows.length; i++) {
// 							if (rows[i] !== "") {
// 								var selRow = rows[i];
// 								var selColum = null;
// 								if (selRow.indexOf(";") > -1) {
// 									selColum = selRow.split(";");
// 								} else {
// 									selColum = selRow.split(",");
// 								}

// 								var bodyJson = {};
// 								var blankValue = false;
// 								for (m = 0; m < selColum.length; m++) {
// 									if (m < 5) {
// 										if (selColum[m].length === 0) {
// 											blankValue = true;
// 											continue;
// 										}
// 									}

// 									var flColum = selColum[m].replace(/[^A-Za-z 0-9 \.,\?""!@#\$%\^&\*\(\)-_=\+;:<>\/\\\|\}\{\[\]`~]*/g, "");
// 									var objkey = that.arrHeader[m].header;
// 									if (objkey === "Material (MRP Area / Version)") {
// 										objkey = "MaterialID";
// 										bodyJson[objkey] = flColum;
// 									} else {
// 										if (objkey === "VersionActive") {
// 											// Version active contains I18n value of No or Yes in the selected language
// 											// the first regex would remove special characters in other language like ���
// 											// as there is an if check for the string value no regex is needed
// 											if (selColum[m] === oBundle.getText("No")) {
// 												bodyJson[objkey] = false;
// 											} else {
// 												bodyJson[objkey] = true;
// 											}
// 										} else {
// 											bodyJson[objkey] = flColum;
// 										}
// 									}

// 								}

// 								if (!blankValue) {
// 									that.arrColum.push(bodyJson);
// 									blankValue = false;
// 								}
// 							}
// 						}

// 						if (that.arrColum.length !== 0) {
// 							for (var t = 0; t < that.arrColum.length; t++) {
// 								that.arrColum[t]["MaterialID"] = that.arrColum[t].MaterialID + "\n" + " (" + that.arrColum[t].Plant + " / " + that.arrColum[
// 										t]
// 									.MRPArea + " / " + that.arrColum[t].Version + " / " + that.arrColum[t].ReqType + ")";
// 							}
// 							that.arrHeader.splice(1, 4);
// 							this.upldPeriodListModel = new sap.ui.model.json.JSONModel(upldPeriodList);

// 							var oModel = that.getOwnerComponent().getModel("pirModel");

// 							oModel.read("/AreaOfResponsibilitySet", {
// 								success: function (response) {
// 									var plantArray = response.results.map(function (a) {
// 										return a.Plant;
// 									});
// 									oAppCtx.detailData.plantFiltervalue = plantArray;
// 								},
// 								error: function (e) {
// 									// console.log("Error");
// 								}
// 							});

// 							// var oPlantCombo = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant");
// 							// var items = oPlantCombo.getItems();
// 							// var plantKeys = [];
// 							// for (var a = 0; a < items.length; a++) {
// 							// 	plantKeys.push(items[a].getKey());
// 							// }

// 							oAppCtx.detailData = {
// 								materialDetailRowData: that.arrColum,
// 								materialDetailColumnData: that.arrHeader,
// 								materialDetailPeriodList: this.upldPeriodListModel,
// 								sAppId: sAppId
// 							};

// 							var oRouter = sap.ui.core.UIComponent.getRouterFor(that);

// 							var navKey1, navKey2;

// 							if (oAppCtx.NavigationData) {
// 								navKey1 = oAppCtx.NavigationData.navKey1;
// 								navKey2 = oAppCtx.NavigationData.navKey2;
// 							}

// 							oRouter.navTo("PlannedIndepRqmt/to_PlnIndepRqmtObject", {
// 								keys1: navKey1,
// 								keys2: navKey2
// 							});
// 							sap.ui.core.BusyIndicator.hide();
// 							that.uploadfrag().close();

// 						} else {
// 							var ErrorHeader1 = oBundle.getText("UploadFileNoData");

// 							oAppCtx.UploadFlag = false;

// 							MessageBox.error(ErrorHeader1, {
// 								title: "Error",
// 								onClose: null
// 							});

// 							sap.ui.core.BusyIndicator.hide();

// 						}
// 					} else {
// 						oBundle = that.getView().getModel("i18n").getResourceBundle();
// 						ErrorHeader = oBundle.getText("IncorrectCSVFormat");
// 						for (k = 0; k <= aComHeader.length; k++) {
// 							bBoole = cuploadHeaderList[k] === aComHeader[k];
// 							if (bBoole == 0) {
// 								MessageBox.error(ErrorHeader, {
// 									title: "Error",
// 									onClose: null
// 								});
// 								oAppCtx.UploadFlag = false;
// 								sap.ui.core.BusyIndicator.hide();
// 								return;
// 							}
// 						}
// 					}
// 				}, delayInMilliSecond);
// 			}

// 		},

// 		isLeapYear: function (year) {

// 			return ((year % 4 === 0) && (year % 100 !== 0)) || (year % 400 === 0);

// 		},
		
// 		getWeekNumber: function (d) {
    
//     		d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
//     		d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
    		
// 			var yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
// 		    var weekNo = Math.ceil(( ( (d - yearStart) / 86400000) + 1)/7);
//     		if (weekNo == 53) {
//     			weekNo = 53;
//     		}else {
// 				weekNo = 52;
// 			}
// 			return weekNo;
// 		},

// 		getUploadNavigationKeys: function () {

// 			var oAppCtx = sap.ui.getCore().AppContext;
// 			if (!oAppCtx) {
// 				sap.ui.getCore().AppContext = new Object();
// 				oAppCtx = sap.ui.getCore().AppContext;
// 			}

// 			var oModel = that.getOwnerComponent().getModel("pirModel");

// 			oModel.read("/PlannedIndepRqmt?$top=1&$orderby=Product", {
// 				success: function (oData) {

// 					var nMaterialID, nPlant, nMRPArea, nReqType, nVersion, nReqSegment, nReqPlan, nPeriodType;

// 					nMaterialID = encodeURIComponent(oData.results[0].Product).replaceAll("'", "''"); //!, ', (, ), and *) are reserved characters it can happen that a product contains a single quote we need to deal with this as well.
// 					nPlant = oData.results[0].Plant;
// 					nMRPArea = encodeURIComponent(oData.results[0].MRPArea).replaceAll("'", "''");
// 					nReqType = oData.results[0].PlndIndepRqmtType;
// 					nVersion = oData.results[0].PlndIndepRqmtVersion;

// 					nReqSegment = oData.results[0].RequirementSegment;
// 					nReqPlan = oData.results[0].RequirementPlan;

// 					nPeriodType = oData.results[0].PeriodType;

// 					var plantStartDate = new Date();

// 					var plantStartYear = plantStartDate.getFullYear();
// 					var plantStartMonth = plantStartDate.getMonth();

// 					var onejan = new Date(plantStartYear, 0, 1);
					
// 					var currentWeekNumber = this.getWeek(plantStartDate);

// 					var plannedPeriod;

// 					if (nPeriodType === "M") {

// 						plantStartMonth = plantStartMonth + 1;

// 						if (plantStartMonth < 10) {
// 							plannedPeriod = plantStartYear + "0" + plantStartMonth;
// 						} else {
// 							plannedPeriod = plantStartYear + "" + plantStartMonth;
// 						}
// 					} else if (nPeriodType === "W") {

// 						if (currentWeekNumber < 10) {
// 							plannedPeriod = plantStartYear + "0" + currentWeekNumber;
// 						} else {
// 							plannedPeriod = plantStartYear + "" + currentWeekNumber;
// 						}
// 					}

// 					var navKey1 = "Product='" + nMaterialID + "',Plant='" + nPlant + "',MRPArea='" + nMRPArea + "',PlndIndepRqmtType='" +
// 						nReqType +
// 						"',PlndIndepRqmtVersion='" + nVersion + "',RequirementPlan='" + nReqPlan + "',RequirementSegment='" + nReqSegment + "'";

// 					var navKey2 = navKey1 + ",PlndIndepRqmtPeriod='" + plannedPeriod + "',PeriodType='" + nPeriodType + "'";

// 					oAppCtx.NavigationData = {
// 						navKey1: navKey1,
// 						navKey2: navKey2

// 					};

// 				}.bind(this),
// 				error: function (errorMessage) {
// 					var errorMessageText = errorMessage.message + " - " + errorMessage.statusText;
// 					sap.m.MessageBox.error(
// 						errorMessageText, {
// 							actions: sap.m.MessageBox.Action.CLOSE
// 						}
// 					);
// 				}
// 			});

// 		},
		
// 		getWeek: function (oDate) {
// 		  // Copy the date to avoid modifying the original object
// 		  var d = new Date(oDate);
		
// 		  // Set the date to the nearest Thursday (the ISO 8601 standard week start)
// 		  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
		
// 		  // Get the year of the Thursday
// 		  var year = d.getFullYear();
		
// 		  // Get the first day of the year
// 		  var yearStart = new Date(year, 0, 1);
		
// 		  // Check if the week belongs to the following year
// 		  if (year !== yearStart.getFullYear()) {
// 		    year = yearStart.getFullYear();
// 		    yearStart = new Date(year, 0, 1);
// 		  }
		
// 		  // Calculate the week number based on the Thursday and the year's first day
// 		  var weekNumber = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
		
// 		  return weekNumber;
// 		},


// 		goButtonPress: function () {
// 			sap.ui.getCore().byId(sAppId + "--listReportFilter-btnGo").firePress();
// 		},

// 		onSelect: function (oEvent) {

// 			oEvent.getSource().fireChange();
// 		},

// 		onSelectionChange: function (oEvent) {

// 			var oCustomControl = oEvent.getSource().getSelectedKey();
// 			var reachmonth = this.getView().byId("filtm");
// 			var reachweak = this.getView().byId("filtw");

// 			if (oCustomControl === "W") {
// 				reachmonth.setVisible(false);
// 				reachweak.setVisible(true);
// 			} else {
// 				reachmonth.setVisible(true);
// 				reachweak.setVisible(false);
// 			}
// 		},

// 		onBeforeRebindTableExtension: function (oEvent) {
// 			var oBindingParams = oEvent.getParameter("bindingParams");
// 			oBindingParams.parameters = oBindingParams.parameters || [];

// 			var oSmartTable = oEvent.getSource();
// 			var oSmartFilterBar = this.byId(oSmartTable.getSmartFilterId());
// 			if (oSmartFilterBar instanceof sap.ui.comp.smartfilterbar.SmartFilterBar) {
// 				var oCustomControl = oSmartFilterBar.getControlByKey("AccCurentpdrange");
// 				if (oCustomControl instanceof sap.m.MultiComboBox) {
// 					var vPriceRange = oCustomControl.getSelectedKeys();
// 					if (vPriceRange && vPriceRange.length > 0) {
// 						for (var i = 0; i < vPriceRange.length; i++) {
// 							if (vPriceRange[i] === "50") {
// 								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "LT", "50"));
// 							} else if (vPriceRange[i] === "75") {
// 								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "BT", "50", "75"));
// 							} else if (vPriceRange[i] === "100") {
// 								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "BT", "76", "100"));
// 							} else if (vPriceRange[i] === "125") {
// 								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "BT", "101", "125"));
// 							} else if (vPriceRange[i] === "126") {
// 								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "GT", "125"));
// 							}
// 						}
// 					}
// 				}
// 			}

// 			var PeriodIndicator = oSmartFilterBar.getControlByKey("PeriodIndicator").getSelectedKey();
// 			var PeriodIndFilter = new sap.ui.model.Filter("PeriodType", "EQ", PeriodIndicator.trim());
// 			var oCustomControlLastPeriod = oSmartFilterBar.getControlByKey("AccLastPeriodRange");
// 			var vPeriodRange = oCustomControlLastPeriod.getSelectedKeys();
// 			oBindingParams.filters.push(PeriodIndFilter);
// 			if (PeriodIndicator === "W") {
// 				var reachWeekKey = oSmartFilterBar.getControlByKey("Reachweek").getSelectedKey();

// 				if (reachWeekKey && reachWeekKey.length > 0) {
// 					var reachWeekFilter = new sap.ui.model.Filter("NumberOfForecasts", "LE", reachWeekKey);
// 					oBindingParams.filters.push(reachWeekFilter);
// 				}

// 				if (oSmartFilterBar instanceof sap.ui.comp.smartfilterbar.SmartFilterBar) {
// 					if (oCustomControlLastPeriod instanceof sap.m.MultiComboBox) {
// 						if (vPeriodRange && vPeriodRange.length > 0) {
// 							for (i = 0; i < vPeriodRange.length; i++) {
// 								if (vPeriodRange[i] === "50") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "LT", "50"));
// 								} else if (vPeriodRange[i] === "75") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "BT", "50", "75"));
// 								} else if (vPeriodRange[i] === "100") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "BT", "76", "100"));
// 								} else if (vPeriodRange[i] === "125") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "BT", "101", "125"));
// 								} else if (vPeriodRange[i] === "126") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "GT", "125"));
// 								}
// 							}
// 						}
// 					}
// 				}
// 			} else {
// 				var reachMonthKey = oSmartFilterBar.getControlByKey("Reachmonth").getSelectedKey();
// 				if (reachMonthKey && reachMonthKey.length > 0) {
// 					var reachMonthFilter = new sap.ui.model.Filter("NumberOfForecasts", "LE", reachMonthKey);
// 					oBindingParams.filters.push(reachMonthFilter);
// 				}

// 				if (oSmartFilterBar instanceof sap.ui.comp.smartfilterbar.SmartFilterBar) {
// 					if (oCustomControlLastPeriod instanceof sap.m.MultiComboBox) {
// 						if (vPeriodRange && vPeriodRange.length > 0) {
// 							for (i = 0; i < vPeriodRange.length; i++) {
// 								if (vPeriodRange[i] === "50") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "LT", "50"));
// 								} else if (vPeriodRange[i] === "75") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "BT", "50", "75"));
// 								} else if (vPeriodRange[i] === "100") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "BT", "76", "100"));
// 								} else if (vPeriodRange[i] === "125") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "BT", "101", "125"));
// 								} else if (vPeriodRange[i] === "126") {
// 									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "GT", "125"));
// 								}
// 							}
// 						}
// 					}
// 				}
// 			}

// 		},
// 		UploadCancel: function () {
// 			this.uploadfrag().close();
// 		},

// 		onEditPIRPress: function (oEvent) {

// 			var sMatTableId =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
// 			var oMatTable = sap.ui.getCore().byId(sMatTableId);

// 			var iMaxRowLimit = 50;
// 			if (oMatTable) {
// 				oMatTable.setGrowingThreshold(iMaxRowLimit);
// 			}

// 			var aContexts = this.extensionAPI.getSelectedContexts();

// 			var oView = this.getView();
// 			var periodType = oView.byId("PeriodIndicator-comboBox").getSelectedKey();

// 			var oAppCtx = sap.ui.getCore().AppContext;
// 			if (!oAppCtx) {
// 				sap.ui.getCore().AppContext = new Object();
// 				oAppCtx = sap.ui.getCore().AppContext;
// 			}

// 			oAppCtx.PIRData = {
// 				aContexts: aContexts,
// 				sAppId: sAppId,
// 				periodType: periodType
// 			};

// 			this.navigateToEditPIR();
// 		},

// 		onBeforeRendering: function (oEvent) {
// 			var sEditPIRId = sAppId + "--idEditButton";
// 			var pirButton = this.byId(sEditPIRId);
// 			pirButton.setEnabled(false);

// 			var sCreatePIRId = sAppId + "--idCreateButton";
// 			var createButton = this.byId(sCreatePIRId);
// 			createButton.setEnabled(false);

// 			var oSmartTable = sap.ui.getCore().byId(sAppId + "--listReport");
// 			this.hideFilterTabInP13nDialogSettings(oSmartTable);
// 		},

// 		/**
// 		 * Hides the filter tab in the P13nDialog of a SmartTable
// 		 * @param {sap.ui.comp.smarttable.SmartTable} oSmartTable - object of the SmartTable where the filter tab will be hidden. 
// 		 */
// 		hideFilterTabInP13nDialogSettings: function (oSmartTable) {
// 			oSmartTable.data("p13nDialogSettings", {
// 				filter: {
// 					visible: false
// 				}
// 			});
// 		},

// 		onPressCreatePIR: function (oEvent) {

// 			if (!this._oCreateDialog) {
// 				this._oCreateDialog = sap.ui.xmlfragment("zns.zf_ftp.pir_upload_program.ext.fragment.CreatePIR", this);
// 				this.getView().addDependent(this._oCreateDialog);
// 			}

// 			var oAppCtx = sap.ui.getCore().AppContext;
// 			if (!oAppCtx) {
// 				sap.ui.getCore().AppContext = new Object();
// 				oAppCtx = sap.ui.getCore().AppContext;
// 			}

// 			var reqSegLabel = sap.ui.getCore().byId("lblReqSeg");
// 			var reqSegInput = sap.ui.getCore().byId("reqSegListId");

// 			reqSegLabel.setVisible(false);
// 			reqSegInput.setVisible(false);
// 			reqSegInput.removeAllTokens();

// 			var sMatTableId =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
// 			var oMatTable = sap.ui.getCore().byId(sMatTableId);

// 			var selectedItem = oMatTable.getSelectedItem().getBindingContext();
// 			var materialNumber = selectedItem.getProperty("Product");
// 			var selectedReqSegment = selectedItem.getProperty("RequirementSegment");

// 			materialNumber = decodeURIComponent(decodeURIComponent(materialNumber));

// 			var oProductFilter = new sap.ui.model.Filter("Product", sap.ui.model.FilterOperator.EQ, materialNumber.trim());

// 			var oModel = this.getOwnerComponent().getModel("pirModel");

// 			var reqactv = sap.ui.getCore().byId("versionActvId");

// 			var selectedVersionStatus = selectedItem.getProperty("PlndIndepRqmtIsActive");
// 			if (selectedVersionStatus === "X") {
// 				reqactv.setState(true);
// 			} else {
// 				reqactv.setState(false);
// 			}
// 			//end 
// 			oModel.read("/RequirementSegment", {
// 				filters: [
// 					oProductFilter
// 				],
// 				success: function (oData) {
// 					var oResults = oData.results;
// 					if (oResults.length) {
// 						reqSegLabel.setVisible(true);
// 						reqSegInput.setVisible(true);
// 						var reqSegModel = new sap.ui.model.json.JSONModel(oResults);
// 						oAppCtx.detailData = {
// 							regSegmentList: reqSegModel
// 						};

// 						if (selectedReqSegment) {
// 							var token = [];

// 							token.push(new sap.m.Token({
// 								key: selectedReqSegment,
// 								text: selectedReqSegment
// 							}));
// 							reqSegInput.setTokens(token);

// 						}
// 					}
// 				},
// 				error: function (errorMessage) {}
// 			});

// 			var selectedReqType = selectedItem.getProperty("PlndIndepRqmtType");

// 			var selectedReqPlan = selectedItem.getProperty("RequirementPlan");

// 			var versionInput = sap.ui.getCore().byId("versionListId");
// 			versionInput.setSelectedKey("");

// 			var reqTypeInput = sap.ui.getCore().byId("reqTypeListId");
// 			reqTypeInput.setSelectedKey(selectedReqType);
// 			//--- Disable manual input
// 			reqTypeInput.addDelegate({
// 				onAfterRendering: function (evt) {
// 					var oSrc = evt.srcControl;
// 					oSrc.$().find("input").attr("readonly", true);
// 				}
// 			});

// 			var reqPlanInput = sap.ui.getCore().byId("reqPlanSelId");
// 			reqPlanInput.setValue(selectedReqPlan);
// 			sap.ui.getCore().byId("createEditPIRButtonId").setEnabled(true);
// 			this._oCreateDialog.open();
// 		},
// 		onCreatePIRCancel: function (oEvent) {
// 			var reqPlanInput = sap.ui.getCore().byId("reqPlanSelId");
// 			reqPlanInput.setValue("");
// 			reqPlanInput.setValueState("None");

// 			var versionInput = sap.ui.getCore().byId("versionListId");
// 			versionInput.setValue("");
// 			versionInput.setValueState("None");

// 			var reqTypeInput = sap.ui.getCore().byId("reqTypeListId");
// 			reqTypeInput.setValue("");
// 			reqTypeInput.setValueState("None");

// 			sap.ui.getCore().byId("createEditPIRButtonId").setEnabled(false);

// 			this._oCreateDialog.close();
// 		},

// 		onVersionListChange: function () {
// 			var versionControlID = sap.ui.getCore().byId("versionListId");

// 			versionControlID.setValueState(sap.ui.core.ValueState.None);
// 			versionControlID.setValueStateText("Select the Version");
// 			sap.ui.getCore().byId("createEditPIRButtonId").setEnabled(true);
// 		},
		
// 		onLiveChangeInput: function (oEvent) {
// 			var oValue = oEvent.getParameter("value");
// 			var rexValue = /^[a-zA-Z0-9������_ -]*$/g;
// 			if (!oValue.match(rexValue)) {
// 				sap.ui.getCore().byId("reqPlanSelId").setValueState(sap.ui.core.ValueState.Error);
// 				sap.ui.getCore().byId("createEditPIRButtonId").setEnabled(false);
// 			} else {
// 				sap.ui.getCore().byId("reqPlanSelId").setValueState(sap.ui.core.ValueState.None);
// 			}
// 		},

// 		onPressCreateEditPIR: function (oEvent) {

// 			var oBundle = that.getView().getModel("i18n").getResourceBundle();
// 			var aContexts = this.extensionAPI.getSelectedContexts();

// 			var oView = this.getView();
// 			var periodType = oView.byId("PeriodIndicator-comboBox").getSelectedKey();

// 			var version = sap.ui.getCore().byId("versionListId").getSelectedKey();
// 			var reqType = sap.ui.getCore().byId("reqTypeListId").getSelectedKey();

// 			var reqPlan = encodeURIComponent(sap.ui.getCore().byId("reqPlanSelId").getValue());

// 			var reqSegTokens = sap.ui.getCore().byId("reqSegListId").getTokens();
// 			var reqSeg;

// 			var sMatTableId =
// 				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
// 			var oMatTable = sap.ui.getCore().byId(sMatTableId);

// 			var selectedItem = oMatTable.getSelectedItem().getBindingContext();

// 			var selectedReqSegment = selectedItem.getProperty("RequirementSegment");

// 			if (sap.ui.getCore().byId("reqSegListId").getVisible()) {
// 				if (reqSegTokens[0]) {
// 					reqSeg = reqSegTokens[0].getText();
// 				} else {
// 					reqSeg = "";
// 				}
// 			} else {
// 				if (selectedReqSegment) {
// 					reqSeg = selectedReqSegment;
// 				} else {
// 					reqSeg = "";
// 				}
// 			}

// 			var versionControlID = sap.ui.getCore().byId("versionListId");

// 			if (!version) {

// 				var versionErrorMsgText = oBundle.getText("VersionErrorMessageText");

// 				versionControlID.setValueState(sap.ui.core.ValueState.Error);
// 				versionControlID.setValueStateText(versionErrorMsgText);

// 			} else {

// 				versionControlID.setValueState(sap.ui.core.ValueState.None);
// 				versionControlID.setValueStateText("");

// 				var oAppCtx = sap.ui.getCore().AppContext;
// 				if (!oAppCtx) {
// 					sap.ui.getCore().AppContext = new Object();
// 					oAppCtx = sap.ui.getCore().AppContext;
// 				}

// 				oAppCtx.CreateFlag = true;
// 				var verAct = sap.ui.getCore().byId("versionActvId").getState();

// 				oAppCtx.PIRData = {
// 					aContexts: aContexts,
// 					sAppId: sAppId,
// 					periodType: periodType,
// 					version: version,
// 					reqType: reqType,
// 					reqPlan: reqPlan,
// 					reqSeg: reqSeg,
// 					verAct: verAct
// 				};

// 				this.navigateToEditPIR();
// 			}
// 		},

// 		navigateToEditPIR: function (oEvent) {

// 			var oView = this.getView();
// 			var aContexts = this.extensionAPI.getSelectedContexts();

// 			if (aContexts.length > 0) {
// 				var jsonModel = new sap.ui.model.json.JSONModel(aContexts);
// 				sap.ui.getCore().setModel(jsonModel);
// 			}

// 			var nMaxLength = aContexts.length - 1;
// 			var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
// 			var keys1 = jsonModel.getData()[nMaxLength].sPath.split("(")[1].slice(0, -1);
// 			var plannedPeriod;
// 			var periodType = oView.byId("PeriodIndicator-comboBox").getSelectedKey();
// 			var plantStartDate = new Date();
// 			var plantStartYear = plantStartDate.getFullYear();
// 			var plantStartMonth = plantStartDate.getMonth();

// 			var onejan = new Date(plantStartYear, 0, 1);
// 			var currentWeekNumber = this.getWeek(plantStartDate);
// 			if (periodType === "M") {
// 				plantStartMonth = plantStartMonth + 1;
// 				if (plantStartMonth < 10) {
// 					plannedPeriod = plantStartYear + "0" + plantStartMonth;
// 				} else {
// 					plannedPeriod = plantStartYear + "" + plantStartMonth;
// 				}
// 			} else if (periodType === "W") {

// 				if (currentWeekNumber < 10) {
// 					plannedPeriod = plantStartYear + "0" + currentWeekNumber;
// 				} else {
// 					plannedPeriod = plantStartYear + "" + currentWeekNumber;
// 				}
// 			}

// 			var keys2 = keys1 + ",PlndIndepRqmtPeriod='" + plannedPeriod + "',PeriodType='" + periodType + "'";

// 			oRouter.navTo("PlannedIndepRqmt/to_PlnIndepRqmtObject", {
// 				keys1: keys1,
// 				keys2: keys2
// 			});
// 		},

// 		handleValueHelp: function (oEvent) {
// 			var sInputValue = oEvent.getSource().getValue();
// 			this.reqSegnputId = oEvent.getSource().getId();
// 			var oAppCtx = sap.ui.getCore().AppContext;
// 			var reqSegmentlList;

// 			if (oAppCtx.detailData) {
// 				reqSegmentlList = oAppCtx.detailData.regSegmentList;
// 			}

// 			if (!this._reqSegValueHelpDialog) {
// 				this._reqSegValueHelpDialog = sap.ui.xmlfragment(
// 					"zns.zf_ftp.pir_upload_program.ext.fragment.RequirementSegmentSelection",
// 					this
// 				);

// 				this.getView().addDependent(this._reqSegValueHelpDialog);
// 			}

// 			var reqSegList = sap.ui.getCore().byId("requirementSegmentListTable");
// 			reqSegList.setModel(reqSegmentlList);

// 			var reqSegListId = sap.ui.getCore().byId("reqSegListId");
// 			reqSegListId.setModel(reqSegmentlList, "reqSegLis");

// 			this._reqSegValueHelpDialog.getBinding("items").filter([new Filter(
// 				"PlndIndepRqmtSegment",
// 				sap.ui.model.FilterOperator.Contains, sInputValue.trim()
// 			)]);

// 			this._reqSegValueHelpDialog.open(sInputValue);
// 		},

// 		handleSearch: function (oEvent) {
// 			var sValue = oEvent.getParameter("value");
// 			var oSegmentFilter = new Filter("PlndIndepRqmtSegment", sap.ui.model.FilterOperator.Contains, sValue);
// 			var oSegmenationFilter = new Filter("PlndIndepRqmtSegmentationText", sap.ui.model.FilterOperator.Contains, sValue);

// 			var reqSegSearchFilter = [];

// 			var oDataFilter = new sap.ui.model.Filter({
// 				filters: [oSegmentFilter, oSegmenationFilter],
// 				and: false
// 			});

// 			reqSegSearchFilter.push(oDataFilter);

// 			var oBinding = oEvent.getSource().getBinding("items");
// 			oBinding.filter([reqSegSearchFilter]);
// 		},

// 		handleClose: function (oEvent) {
// 			var aContexts = oEvent.getParameter("selectedContexts");
// 			var token = [];

// 			sap.ui.getCore().byId("reqSegListId").updateInputField("");
// 			sap.ui.getCore().byId("reqSegListId").setValueState(sap.ui.core.ValueState.None);

// 			if (aContexts && aContexts.length) {
// 				var productInput = sap.ui.getCore().byId(this.reqSegnputId);
// 				for (var i = 0; i < aContexts.length; i++) {
// 					token.push(new sap.m.Token({
// 						key: aContexts[i].getObject().PlndIndepRqmtSegment,
// 						text: aContexts[i].getObject().PlndIndepRqmtSegment
// 					}));
// 					productInput.setTokens(token);
// 				}
// 			}
// 			oEvent.getSource().getBinding("items").filter([]);
// 		}
// 	});
// });





/*
 * Copyright (C) 2009-2024 SAP SE or an SAP affiliate company. All rights reserved.
 */
sap.ui.define([
	"sap/i2d/mpe/lib/aors1/MRPAOR/AORHandler",
	"sap/ui/core/routing/HashChanger",
	"sap/m/MessageBox",
	"sap/ui/unified/FileUploaderParameter",
	"sap/ui/model/Filter",
	"zns/zf_ftp/pir_upload_program/formatter/Formatter"
	//"i2d/pp/ppfcdmpir/manages1/formatter/Formatter"
], function (
	AORHandler,
	HashChanger, MessageBox, FileUploaderParameter, Filter, Formatter) {
	"use strict";
	var sAppId;
	// var bSelAll;
	// var bSelAllNxt;
	var oMaterialTable;
	var that;
	var bUpload;
	var btnUpload;
	var bErr;
	var bInit;
	return sap.ui.controller("zns.zf_ftp.pir_upload_program.ext.controller.ListReportExt", {
		_formatter: Formatter,
		onInit: function (oEvent) {

			that = this;
			bInit = false;
			this._oAORHandler = AORHandler;
			this._oAORHandler.setController(this);
			this._oAORHandler.addUserMenuOption();

			var oEventBus = sap.ui.getCore().getEventBus();
			oEventBus.subscribe("sap.i2d.mpe.lib.aors1", "MRP_AoR_changed", this._onAORChanged, this);

			//this.getOwnerComponent().getModel().attachRequestFailed(this._oAORHandler.onAORRequestError.bind(this._oAORHandler));

			this.getOwnerComponent().getModel().attachRequestFailed(function (oEvent) {
    var bHandled = this._oAORHandler.onAORRequestError(oEvent);
    if (bHandled) {
        var oMessageManager = sap.ui.getCore().getMessageManager();
        var aMessages = oMessageManager.getMessageModel().getData();
        aMessages.forEach(function (oMsg) {
            if (oMsg.message && (oMsg.message.indexOf("@AOR@") > -1 || oMsg.message.indexOf("An exception was raised") > -1)) {
                oMessageManager.removeMessages(oMsg);
            }
        });
    }
}.bind(this));


			var i18nModel = new sap.ui.model.resource.ResourceModel({
				bundleName: "zns.zf_ftp.pir_upload_program.i18n.i18n"
			});
			this.getView().setModel(i18nModel, "i18n");

			// var bSelAll = true;
			sAppId = oEvent.getParameter("id");
			var oBundle = that.getView().getModel("i18n").getResourceBundle();
			// var oAppCtx = sap.ui.getCore().AppContext;

			var idGo =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-btnGo";
			var oGo = sap.ui.getCore().byId(idGo);
			/*			oGo.attachBrowserEvent("mousedown", function (oEvt) {
							var oAppCtx = sap.ui.getCore().AppContext;
							var arrRemoveItems;
							if (oAppCtx) {
								if (oAppCtx.arrRemoveItems) {
									arrRemoveItems = oAppCtx.arrRemoveItems;
									if (arrRemoveItems.length > 0) {
										var sMatTableId =
											"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
										var oMatTable = sap.ui.getCore().byId(sMatTableId);
										for (var count = 0; count < arrRemoveItems.length; count++) {
											var oItem = arrRemoveItems[count];
											oMatTable.addItem(oItem);
										}
										oMatTable.setGrowingThreshold(50);

										var label =
											"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReport-header";
										var oLabel = sap.ui.getCore().byId(label);

										var materialHeaderText = oBundle.getText("MaterialHeaderText") + "(" + oMatTable.getItems().length + ")";

										oLabel.setText(materialHeaderText);
									}
						arrRemoveItems = [];
						oAppCtx.arrRemoveItems = [];
					}
					var sEditPIRId = sAppId + "--idEditButton";
					var oEditPIR = sap.ui.getCore().byId(sEditPIRId);
					var editButtonText = oBundle.getText("NavigationButtonTextEdit");
					oEditPIR.setText(editButtonText);
				}
			});*/


			var oHashChanger = HashChanger.getInstance();
			oHashChanger.init();
			oHashChanger.attachEvent("hashChanged", function (oEvent1) {

				//var newHash = oEvent.getParameter("newHash");
				//var sHash = newHash.substring(0, 15);
				//var sConst = '?sap-iapp-state';

				that.updateTableData();

			});

			oMaterialTable = sap.ui.getCore().byId(sAppId + "--responsiveTable");

			oMaterialTable.setMode("MultiSelect");
			// var pirSmartTable = sap.ui.getCore().byId(sAppId + "--listReport");

			// var oBundle = this.getView().getModel("i18n").getResourceBundle();

			var sEditPIRId = sAppId + "--idEditButton";
			var pirButton = this.byId(sEditPIRId);
			pirButton.setType(sap.m.ButtonType.Emphasized);
			pirButton.setTooltip(oBundle.getText("NavigationButtonToolTipEdit"));

			var sUploadPIRId = sAppId + "--idUploadButton";
			var uploadButton = this.byId(sUploadPIRId);
			uploadButton.setTooltip(oBundle.getText("UploadandEditButtonToolTip"));

			var sCreatePIRId = sAppId + "--idCreateButton";
			var createButton = this.byId(sCreatePIRId);

			createButton.setTooltip(oBundle.getText("CreateButtonToolTip"));

			var errorMessageButtonId = sAppId + "--ErrorLogButton";
			var errorMessageButton = this.byId(errorMessageButtonId);
			errorMessageButton.setType(sap.m.ButtonType.Emphasized);
			errorMessageButton.setTooltip(oBundle.getText("UploadErrorMessageButtonToolTip"));

			if (oMaterialTable) {
				oMaterialTable.attachSelectionChange(this.rowSelectionChange);
				oMaterialTable.attachUpdateFinished(this.onUpdate);
			}

			var fId = sAppId + "--listReportFilter";

			var oFilter = sap.ui.getCore().byId(fId);

			oFilter.attachFilterChange(function () {
				var oAppCtx = sap.ui.getCore().AppContext;

				var sFooterId = sAppId + "--template::FooterToolbar";
				var oFooter = sap.ui.getCore().byId(sFooterId);

				var mrpId = sAppId + "--listReportFilter-filterItemControl_BASIC-MRPArea";
				var oMrp = sap.ui.getCore().byId(mrpId);

				var sMatTableId =
					"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
				var oMatTable = sap.ui.getCore().byId(sMatTableId);

				if (oAppCtx) {
					if (oAppCtx.UploadFlag) {
						if (bUpload) {
							if (btnUpload === false) {

								oAppCtx.UploadFlag = false;
								bUpload = false;

								oMatTable.setGrowingThreshold(50);
								var oMatCombo = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Product");

								oMatCombo.removeAllTokens();

								if (oMrp) {
									oMrp.removeAllTokens();
								}

								if (oFooter) {
									oFooter.setVisible(false);
								}
							}
						} else {
							if (oFooter) {
								oFooter.setVisible(false);

							}

						}
					}
				}
			});

			that.getUploadNavigationKeys();

			this.getView().byId("listReport").setProperty("useExportToExcel", true);

		},

		onInitSmartFilterBarExtension: function (oEvent) {
			var oSmartFilterBar = oEvent.getSource();
			if (oSmartFilterBar instanceof sap.ui.comp.smartfilterbar.SmartFilterBar) {
				this._getCustomVariant(oSmartFilterBar);
				that._setCustomVariant(oSmartFilterBar);
				this.setDefaultFilter();
			}
		},

		_getCustomVariant: function (oSmartFilterBar) {

			oSmartFilterBar.attachAfterVariantLoad(function (oData) {

				var oFilterData = this.getFilterData();
				var oCustomFieldData = oFilterData["_CUSTOM"];

				var oCustomFieldAccCurentpdrange = this.getControlByKey("AccCurentpdrange");
				var oCustomFieldAccLastpdrange = this.getControlByKey("AccLastPeriodRange");
				var oCustomFieldPeriodIndicator = this.getControlByKey("PeriodIndicator");
				var oCustomFieldReachmonth = this.getControlByKey("Reachmonth");
				var oCustomFieldReachweek = this.getControlByKey("Reachweek");

				oCustomFieldAccCurentpdrange.setSelectedKeys(oCustomFieldData.accu);
				oCustomFieldAccLastpdrange.setSelectedKeys(oCustomFieldData.accuLast);
				oCustomFieldPeriodIndicator.setSelectedKey(oCustomFieldData.period);
				oCustomFieldReachmonth.setSelectedKey(oCustomFieldData.month);
				oCustomFieldReachweek.setSelectedKey(oCustomFieldData.week);
			});
		},

		_setCustomVariant: function (oSmartFilterBar) {

			oSmartFilterBar.attachBeforeVariantFetch(function (oData) {

				var oCustomFieldAccCurentpdrange = this.getControlByKey("AccCurentpdrange");
				var oCustomFieldAccLastpdrange = this.getControlByKey("AccLastPeriodRange");
				var oCustomFieldPeriodIndicator = this.getControlByKey("PeriodIndicator");
				var oCustomFieldReachmonth = this.getControlByKey("Reachmonth");
				var oCustomFieldReachweek = this.getControlByKey("Reachweek");

				oSmartFilterBar.setFilterData({
					_CUSTOM: {
						accu: oCustomFieldAccCurentpdrange.getSelectedKeys(),
						accuLast: oCustomFieldAccLastpdrange.getSelectedKeys(),
						period: oCustomFieldPeriodIndicator.getSelectedKey(),
						month: oCustomFieldReachmonth.getSelectedKey(),
						week: oCustomFieldReachweek.getSelectedKey()
					}
				});
			});
		},

		updateTableData: function () {

			var oAppCtx = sap.ui.getCore().AppContext;
			var pageLoaded;

			if (!oAppCtx) {
				sap.ui.getCore().AppContext = new Object();
				oAppCtx = sap.ui.getCore().AppContext;
			}

			if (oAppCtx.UploadFlag && oAppCtx.back) {
				var materialData = oAppCtx.materialPassed;
				oAppCtx.UploadFlag = false;
				if (oAppCtx.materialPassed.length > 0) {
					that._clearFilter();
					that.setFilter(materialData);
				}
			}

			if (oAppCtx.ObjectPageData) {
				pageLoaded = oAppCtx.ObjectPageData.isPageLoaded;
			}
			if (pageLoaded) {
				if (sap.ui.getCore().byId(
						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-btnGo"
					) !== undefined) {
					sap.ui.getCore().byId(
						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-btnGo"
					).firePress();
				}

				if (sap.ui.getCore().byId(
						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-filterItemControlHeader_Other-PlndIndepRqmtVersion"
					) !== undefined) {
					if (sap.ui.getCore().byId(
							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-filterItemControlHeader_Other-PlndIndepRqmtVersion"
						).getModel() !== undefined) {
						sap.ui.getCore().byId(
							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-filterItemControlHeader_Other-PlndIndepRqmtVersion"
						).getModel().refresh();
					}
				}

				oAppCtx.ObjectPageData.isPageLoaded = false;
			}
			oAppCtx.back = false;
		},

		setFilter: function (materialData) {
			var arrMat = [];
			var arrTokens = [];
			var plantArray = [];
			var oAppCtx = sap.ui.getCore().AppContext;
			var oMatCombo = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Product");
			var oPlantCombo = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant");
			var oPeriodIndicator = sap.ui.getCore().byId(
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--PeriodIndicator-comboBox"
			);
			oMatCombo.removeAllTokens();
			for (var j = 0; j < materialData.length; j++) {
				arrMat.push(materialData[j].materialNumber.trim());

			}

			for (var i = 0; i < materialData.length; i++) {
				plantArray.push(materialData[i].plant.trim());
			}
			oPlantCombo.setSelectedKeys(plantArray);
			oPlantCombo.fireSelectionChange();

			arrMat = Array.from(new Set(arrMat));

			for (var m = 0; m < arrMat.length; m++) {
				var tokens = new sap.m.Token({
					key: arrMat[m],
					text: arrMat[m]
				});
				arrTokens.push(tokens);
			}
			oMatCombo.setTokens(arrTokens);
			oMatCombo.fireTokenUpdate(); //adapt filter count issue fix

			var Indicator = materialData[0].PeriodType.trim();
			if (Indicator === "W") {
				oPeriodIndicator.setSelectedKey("W");
			} else {
				oPeriodIndicator.setSelectedKey("M");
			}

			oAppCtx.back = false;
			this.goButtonPress();
		},

		onAfterRendering: function () {

			var sFooterId = sAppId + "--template::FooterToolbar";
			var oFooter = sap.ui.getCore().byId(sFooterId);
			if (!bErr) {
				oFooter.setVisible(false);
			} else {
				oFooter.setVisible(true);
			}
		},

		setDefaultFilter: function () {

			var oVersion1Filter = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive");

			oVersion1Filter.addDelegate({
				onAfterRendering: function (oEvent) {
					var oBundle = that.getView().getModel("i18n").getResourceBundle();
					var recentlyUsed = oBundle.getText("RecentlyUsed");
					var others = oBundle.getText("Others");
					var selItemsPlant = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant").getSelectedItems().length;
					var plantItems = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant").getItems().length;
					var firstPlantItem;
					if (selItemsPlant !== 0) {
						if (sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant").getSelectedItems()[0].getText() ===
							recentlyUsed || sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant").getSelectedItems()[0].getText() ===
							others) {
							selItemsPlant = 0;
						}
					}
					//note 3484775 - removing presetting plant filter, if no value has been selected

					var selItems = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getSelectedItems()
						.length;
					var activeItems = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()
						.length;
					var firstVersion1Item;
					if (selItems !== 0) {
						if (sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getSelectedItems()[0].getText() ===
							recentlyUsed || sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getSelectedItems()[
								0].getText() === others) {
							selItems = 0;
						}
					}
					
					/*note 3484775
					  Filter on "Version Active" always needs to be set. Default changed to "Yes" and "No" to initially show all materials with any version.
					  As soon as all values are deselected, values "Yes" and "No" are reset on purpose.
					*/
					if (selItems === 0 && activeItems !== 0) {
						if (sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[0].getText() ===
							recentlyUsed) {
							firstVersion1Item = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
								1];

						} else if (sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
								0].getText() ===
							others) {
							firstVersion1Item = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
								2];
								
						} else {
							var secondVersion1Item;
							firstVersion1Item = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
								1];
							secondVersion1Item = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").getItems()[
								2];
						}
						
						if (secondVersion1Item === undefined){
							sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").setSelectedItems(
							firstVersion1Item);
							if (firstVersion1Item !== undefined) {
								if (firstVersion1Item.getKey() !== undefined) {
									sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").setSelectedKeys(
										firstVersion1Item.getKey());
								}
							}
							sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").fireSelectionChange({
							selectedItem: firstVersion1Item
							});
						} else {
							sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").setSelectedItems([
								firstVersion1Item, secondVersion1Item]);
									if (firstVersion1Item !== undefined && secondVersion1Item !== undefined) {
										if (firstVersion1Item.getKey() !== undefined && secondVersion1Item.getKey() !== undefined) {
											sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").setSelectedKeys([
											firstVersion1Item.getKey(), secondVersion1Item.getKey()]);
										}
									}
							sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-PlndIndepRqmtIsActive").fireSelectionChange({
							selectedItems: [firstVersion1Item, secondVersion1Item]
							});
						}
					}					
					sap.ui.getCore().byId(sAppId + "--listReportFilter-btnGo").firePress();
				}
			}, oVersion1Filter);

		},

		_onAORChanged: function _onAORChanged() {
			this.extensionAPI.refreshTable();
			var AppId = this.getView().getId();
			var plantFilter = this.getView().byId(AppId + "--listReportFilter-filterItemControl_BASIC-Plant");

			plantFilter.getModel().refresh();
			plantFilter.refreshAggregation("items");

			plantFilter.clearSelection();
		},

		onExit: function onExit() {
			var oEventBus = sap.ui.getCore().getEventBus();
			oEventBus.unsubscribe("sap.i2d.mpe.lib.aors1", "MRP_AoR_changed", this._onAORChanged, this);
			this._oAORHandler.destroy();
			this._oAORHandler = null;
		},

		onUpdate: function (oEvent) {

			var oBundle = that.getView().getModel("i18n").getResourceBundle();
			if (!bInit) {
				var idGo =
					"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter-btnGo";
				var oGo = sap.ui.getCore().byId(idGo);
				/*				oGo.attachBrowserEvent("mousedown", function (oEvt) {
									var oAppCtx = sap.ui.getCore().AppContext;
									var arrRemoveItems;
									if (oAppCtx) {
										if (oAppCtx.arrRemoveItems) {
											arrRemoveItems = oAppCtx.arrRemoveItems;
											if (arrRemoveItems.length > 0) {
												var sMatTableId =
													"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
												var oMatTable = sap.ui.getCore().byId(sMatTableId);
												for (var count = 0; count < arrRemoveItems.length; count++) {
													var oItem = arrRemoveItems[count];
													oMatTable.addItem(oItem);
												}
												oMatTable.setGrowingThreshold(50);

												var label =
													"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReport-header";
												var oLabel = sap.ui.getCore().byId(label);

												var materialHeaderText = oBundle.getText("MaterialHeaderText") + "(" + oMatTable.getItems().length + ")";

												oLabel.setText(materialHeaderText);

											}

							arrRemoveItems = [];
							oAppCtx.arrRemoveItems = [];
						}
						var sEditPIRId = sAppId + "--idEditButton";
						var oEditPIR = sap.ui.getCore().byId(sEditPIRId);
						var editButtonText = oBundle.getText("NavigationButtonTextEdit");
						oEditPIR.setText(editButtonText);
					}
				});*/

			}

			bInit = true;

			var oAppCtx = sap.ui.getCore().AppContext;
			var oTable = sap.ui.getCore().byId(sAppId + "--responsiveTable");
			// var oBundle = that.getView().getModel("i18n").getResourceBundle();

			var sEditPIRId = sAppId + "--idEditButton";
			var oEditPIR = sap.ui.getCore().byId(sEditPIRId);

			var sCreatePIRId = sAppId + "--idCreateButton";
			var oCreatePIR = sap.ui.getCore().byId(sCreatePIRId);

			if (oAppCtx) {
				if (oAppCtx.materialPassed) {
					var materialPassed = oAppCtx.materialPassed;
				}
			}
			// var iMaxLimit = 50;
			var found = false;
			var remvMat = [];
			var sMatTableId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
			var oMatTable = sap.ui.getCore().byId(sMatTableId);
			var editButtonText;
			if (oTable.getSelectedItems().length === 1) {
				oCreatePIR.setEnabled(true);
				oEditPIR.setEnabled(true);
				editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getSelectedItems().length + ")";
			} else if (oTable.getSelectedItems().length > 1) {
				oCreatePIR.setEnabled(false);
				oEditPIR.setEnabled(true);
				editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getSelectedItems().length + ")";
			} else {
				oCreatePIR.setEnabled(false);
				oEditPIR.setEnabled(false);
				editButtonText = oBundle.getText("NavigationButtonTextEdit");
			}
			if (oAppCtx) {

				var oUpldFlg = oAppCtx.UploadFlag;
				if (oUpldFlg === true) {
					if (materialPassed.length > 0) {
						if (oMatTable) {
							oMatTable.setGrowingThreshold(999999);
						}
					}
				} else {
					if (oMatTable) {

						oMatTable.setGrowingThreshold(50);
						// var editButtonText;

						if (oTable.getSelectedItems().length === 1) {
							oCreatePIR.setEnabled(true);
							oEditPIR.setEnabled(true);
							editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getSelectedItems().length + ")";
						} else if (oTable.getSelectedItems().length > 1) {
							oCreatePIR.setEnabled(false);
							oEditPIR.setEnabled(true);
							editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getSelectedItems().length + ")";
						} else {
							oCreatePIR.setEnabled(false);
							oEditPIR.setEnabled(false);
							editButtonText = oBundle.getText("NavigationButtonTextEdit");
						}

						oEditPIR.setText(editButtonText);

						bErr = false;
					}
				}

				if (oAppCtx.UploadFlag) {

					var arr = oTable.getItems();

					if (materialPassed.length > 0) {
						for (var j = 0; j < arr.length; j++) {

							var tProductId = arr[j].getBindingContext().getProperty("Product");
							var tPlant = arr[j].getBindingContext().getProperty("Plant");
							var tMrparea = arr[j].getBindingContext().getProperty("MRPArea");
							var tVersion = arr[j].getBindingContext().getProperty("PlndIndepRqmtVersion");
							var tReqType = arr[j].getBindingContext().getProperty("PlndIndepRqmtType");

							var tReqPlan = arr[j].getBindingContext().getProperty("RequirementPlan");
							var tReqSeg = arr[j].getBindingContext().getProperty("RequirementSegment");

							found = false;
							for (var i = 0; i < materialPassed.length; i++) {
								var pProductId = materialPassed[i].materialNumber;
								var pPlant = materialPassed[i].plant;
								var pMrparea = materialPassed[i].mrpArea;
								var pVersion = materialPassed[i].version;
								var pReqType = materialPassed[i].ReqType;

								var pReqPlan = materialPassed[i].ReqPlan;
								var pReqSeg = materialPassed[i].ReqSeg;

								if ((pProductId === tProductId) &&
									(pPlant === tPlant) &&
									(pMrparea === tMrparea) &&
									(pVersion === tVersion) &&
									(tReqType === pReqType) &&
									(tReqPlan === pReqPlan) &&
									(tReqSeg === pReqSeg)) {
									found = true;
									arr[j].setSelected(true);
									break;
								}
							}
							if (found === false) {
								remvMat.push(arr[j]);
							}

							var label =
								"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReport-header";
							var oLabel = sap.ui.getCore().byId(label);
							oLabel.setText("Materials(" + oTable.getItems().length + ")");

						}

						var arrRemoveItems = [];

						for (var k = 0; k < remvMat.length; k++) {
							oTable.removeItem(remvMat[k]);
							arrRemoveItems.push(remvMat[k]);
						}

						oAppCtx.arrRemoveItems = arrRemoveItems;
						arrRemoveItems = [];

						var labl =
							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReport-header";
						var oLabl = sap.ui.getCore().byId(labl);
						oLabl.setText("Materials(" + oTable.getItems().length + ")");

						var editPIRButtonText;

						if (oTable.getItems().length === 1) {
							oCreatePIR.setEnabled(true);
							oEditPIR.setEnabled(true);
							editPIRButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getItems().length + ")";
						} else if (oTable.getItems().length > 1) {
							oCreatePIR.setEnabled(false);
							oEditPIR.setEnabled(true);
							editPIRButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + oTable.getItems().length + ")";
						} else {
							oCreatePIR.setEnabled(false);
							oEditPIR.setEnabled(false);
							editPIRButtonText = oBundle.getText("NavigationButtonTextEdit");
						}

						oEditPIR.setText(editPIRButtonText);
					}
				}
			}

			if (oAppCtx) {
				if (oAppCtx.UploadFlag && oAppCtx.back) {
					bUpload = true;
					oAppCtx.UploadFlag = false;
					btnUpload = true;
				} else if (oAppCtx.CreateFlag) {

					oAppCtx.CreateFlag = false;

				}
			}

			for (var r = 0; r < this.getColumns.length; r++) {
				if (this.getColumns()[r].getHeader().getText() === "Material") {
					this.getColumns()[r].getHeader().setTooltip(oBundle.getText("ColumnHeaderMaterial"));
					break;
				}
			}

		},

		rowSelectionChange: function (oEvent) {
			var oBundle = that.getView().getModel("i18n").getResourceBundle();
			oMaterialTable = sap.ui.getCore().byId(oEvent.getParameter("id"));

			var sEditPIRId = sAppId + "--idEditButton";
			var sCreatePIRId = sAppId + "--idCreateButton";

			var oEditPIR = sap.ui.getCore().byId(sEditPIRId);
			var oCreatePIR = sap.ui.getCore().byId(sCreatePIRId);

			if (oMaterialTable) {
				var oTable = oEvent.getSource(),
					selectedRows = oTable.getSelectedItems(),
					editButtonText;

				if (selectedRows.length === 1) {
					oCreatePIR.setEnabled(true);
					oEditPIR.setEnabled(true);
					editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + selectedRows.length + ")";
					oEditPIR.setText(editButtonText);
				} else if (selectedRows.length > 1) {
					oCreatePIR.setEnabled(false);
					oEditPIR.setEnabled(true);
					editButtonText = oBundle.getText("NavigationButtonTextEdit") + " (" + selectedRows.length + ")";
					oEditPIR.setText(editButtonText);
				} else {
					oCreatePIR.setEnabled(false);
					oEditPIR.setText(oBundle.getText("NavigationButtonTextEdit"));
					oEditPIR.setEnabled(false);
				}
			}
		},
		uploadfrag: function () {

			var fileUpload = sap.ui.getCore().byId("idfileUploaderer");

			if (fileUpload) {
				fileUpload.setValue("");
			}

			if (!this._oDialog1) {
				this._oDialog1 = sap.ui.xmlfragment("zns.zf_ftp.pir_upload_program.ext.fragment.upload", this);

				this.getView().addDependent(this._oDialog1);
			}
			this._oDialog1.getBeginButton().setEnabled(false);
			this._oDialog1.getContent()[0].getContent()[1].getItems()[0].oBrowse.setText("Browse");
			return this._oDialog1;
		},
		onClickUpload: function () {
			this.uploadfrag().open();
		},
		handleValueChange: function (oEvent) {
			if (oEvent.getParameter("newValue") !== "") {
				this._oDialog1.getBeginButton().setEnabled(true);
			} else {
				this._oDialog1.getBeginButton().setEnabled(false);
			}
		},

		fileSizepopup: function (oEvent) {

			var oBundle = that.getView().getModel("i18n").getResourceBundle();
			var ErrorMsg = oBundle.getText("FileSizeErrorMsg");
			var ErrorMsg1 = oBundle.getText("FileSizeErrorMsg1");
			var ErrorHeader = oBundle.getText("ErrorFileSizeMsgHeader");
			var fSize = oEvent.getParameter("fileSize");
			var roundedFilesize = fSize.toFixed(2);
			MessageBox.show(ErrorMsg + roundedFilesize + ErrorMsg1, "ERROR", ErrorHeader);
		},

		uploadComplete1: function (oEvent) {

			oEvent.getSource().destroyHeaderParameters();
			var sResponse = oEvent.getParameter("response").split("'")[1];
			if (sResponse) {

				if (sResponse === "1" || sResponse === "Success") {
					that.onUploaded();

				} else {
					var oBundle = this.getView().getModel("i18n").getResourceBundle();
					sap.ui.core.BusyIndicator.hide();
					var virusmessage = oBundle.getText("UploadvirusMessage");
					sap.m.MessageBox.error(
						virusmessage, {
							onClose: function (sAction) {

							}
						}
					);
				}
			}
		},
		onUploadPressed: function () {

			var oFileUploader = sap.ui.getCore().byId("idfileUploaderer");
			this.sUrl = this.getOwnerComponent().getModel("pirModel").sServiceUrl;
			this.sUrl1 = this.getOwnerComponent().getModel("pirModel");

			if (oFileUploader.getValue() === "") {
				return;
			}

			sap.ui.core.BusyIndicator.show(0);

			var sToken = this.sUrl1.getSecurityToken();
			var oHeaderParameter = new FileUploaderParameter({
				name: "X-CSRF-Token",
				value: sToken
			});

			oFileUploader.addHeaderParameter(oHeaderParameter);
			oFileUploader.setSendXHR(true);
			oFileUploader.setUploadUrl(this.sUrl + "/Excel_Upload ");
			oFileUploader.upload(true);

		},

		_clearFilter: function () {

			var fId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReportFilter";
			var oFilterBar = sap.ui.getCore().byId(fId);
			oFilterBar.fireClear();

			var accuracyId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--AccCurentpdrange-combobox";
			var oAccuracy = sap.ui.getCore().byId(accuracyId);
			oAccuracy.clearSelection();

			var lastPeriodAccuracyId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--AccLastPeriodRange-combobox";
			var oLastPeriodAccuracy = sap.ui.getCore().byId(lastPeriodAccuracyId);
			oLastPeriodAccuracy.clearSelection();

			var periodIndicatorId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--PeriodIndicator-comboBox";
			var oP = sap.ui.getCore().byId(periodIndicatorId);
			oP.clearSelection();

			var reachId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--ReachComboBoxm";
			var oReach = sap.ui.getCore().byId(reachId);
			if (oReach) {
				oReach.clearSelection();
				oReach.setSelectedKey("");
			}

			var weekReachId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--ReachComboBoxw";
			var oReachWeek = sap.ui.getCore().byId(weekReachId);
			if (oReachWeek) {
				oReachWeek.clearSelection();
				oReachWeek.setSelectedKey("");
			}

		},
		onUploaded: function () {
			var fileUpload = sap.ui.getCore().byId("idfileUploaderer");
			fileUpload.setValueState(sap.ui.core.ValueState.None);
			if (fileUpload.getValue()) {
				var oAppCtx = sap.ui.getCore().AppContext;
				if (!oAppCtx) {
					sap.ui.getCore().AppContext = new Object();
					oAppCtx = sap.ui.getCore().AppContext;
				}
				oAppCtx.UploadFlag = true;
				that = this;
				bErr = false;
				var sFooId = sAppId + "--template::FooterToolbar";
				var oFoo = sap.ui.getCore().byId(sFooId);
				oFoo.setVisible(false);

				var sMatTableId =
					"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
				var oMatTable = sap.ui.getCore().byId(sMatTableId);
				if (oMatTable) {
					oMatTable.setGrowingThreshold(99999);
				}

				this.upload = true;
				this.oUploadMaterialDetails = [];
				this.arrHeader = [];
				this.arrColum = [];
				that = this;
				var rows = [];
				oAppCtx.materialPassed = [];

				var file = fileUpload.FUEl.files[0];
				var reader = new FileReader();
				reader.onload = function (e) {

					var strCSV = e.target.result;
					that.arr = String.fromCharCode.apply(null, new Uint8Array(strCSV));
					rows = that.arr.split("\n");

				};
				reader.readAsText(file.slice(0, 10 * 1024 * 1024));
				var delayInMilliSecond = 1000;
				setTimeout(function () {
					var row1 = reader.result.split("\n");
					rows = row1;
					var headerVal = rows[0];
					var arrHeaderVal = null;

					//check if the csv file is comma or semicolon delimiter
					if (headerVal.indexOf(";") > -1) {
						arrHeaderVal = headerVal.split(";");
					} else {
						arrHeaderVal = headerVal.split(",");
					}

					var upldPeriodList = [];
					var cuploadHeaderList = [];

					for (var i = 0; i < arrHeaderVal.length; i++) {

						var headerJson = {};

						headerJson.header = arrHeaderVal[i];
						headerJson.header = headerJson.header.replace(/[^A-Za-z 0-9 \.,\?""!@#\$%\^&\*\(\)-_=\+;:<>\/\\\|\}\{\[\]`~]*/g, "");
						if (headerJson.header === '"MaterialID') {
							headerJson.header = headerJson.header.split('"')[1];
						}
						cuploadHeaderList.push(headerJson.header);
						if (headerJson.header === "Material (MRP Area / Version)") {
							headerJson.header = "MaterialID";
						}
						if (i < 9) {
							headerJson.Edit = false;
						} else {
							headerJson.Edit = true;
						}

						if (i === 4) {
							headerJson.Edit = true;
						}
						if (i >= 9) {
							upldPeriodList.push({
								"PeriodText": headerJson.header,
								"PeriodKey": headerJson.header
							});
						}
						if (i === 9) {
							var periodType = headerJson.header.charAt(0);
						}
						that.arrHeader.push(headerJson);

					}

					// var dStartDate = new Date();
					var aComHeader = [];
					var oBundle, ErrorHeader, bBoole, k;
					if (that.arrHeader[9]) {
						var uploadmonth = that.arrHeader[9].header.split(".")[0];
						var dStartYear = that.arrHeader[9].header.split(".")[1];
						var dStartMonth = uploadmonth.slice(1) - 1;

						// var dEndDate = new Date(parseInt(dStartYear) + 1, dStartMonth);

						// var dEndYear = dEndDate.getFullYear();
						// var dEndMonth = dEndDate.getMonth();

						// var numberOfPeriods;
						var oWeek, oYear, arrWeeks = [],
							cHeader1;
						if (periodType === "M") {
							var cHeader = "MaterialID";
							var cHeader2 = "Plant";
							var cHeader3 = "MRPArea";
							var cHeader4 = "Version";
							cHeader1 = "VersionActive";
							var cHeader5 = "ReqType";
							var cHeader6 = "ReqPlan";
							var cHeader7 = "ReqSeg";
							var cHeader8 = "UoM";
							aComHeader.push(cHeader);
							aComHeader.push(cHeader2);
							aComHeader.push(cHeader3);
							aComHeader.push(cHeader4);
							aComHeader.push(cHeader5);
							aComHeader.push(cHeader1);
							aComHeader.push(cHeader6);
							aComHeader.push(cHeader7);
							aComHeader.push(cHeader8);
							++dStartMonth;
							var ListPeriodHeader;
							for (var y = dStartMonth; y <= 12; y++) {
								if (y <= 9) {
									ListPeriodHeader = periodType + 0 + y + "." + dStartYear;
								} else {
									ListPeriodHeader = periodType + y + "." + dStartYear;
								}
								aComHeader.push(ListPeriodHeader);
							}
							var dIncreyear = ++dStartYear;
							for (var x = 1; x < dStartMonth; x++) {
								if (x <= 9) {
									ListPeriodHeader = periodType + 0 + x + "." + dIncreyear;
								} else {
									ListPeriodHeader = periodType + x + "." + dIncreyear;
								}

								aComHeader.push(ListPeriodHeader);

							}
						} else if (periodType === "W") {
							cHeader1 = "MaterialID";
							var cHeader12 = "Plant";
							var cHeader13 = "MRPArea";
							var cHeader14 = "Version";
							var cHeader11 = "VersionActive";
							var cHeader15 = "ReqType";
							var cHeader16 = "ReqPlan";
							var cHeader17 = "ReqSeg";
							var cHeader18 = "UoM";
							arrWeeks.push(cHeader1);
							arrWeeks.push(cHeader12);
							arrWeeks.push(cHeader13);
							arrWeeks.push(cHeader14);
							arrWeeks.push(cHeader15);
							arrWeeks.push(cHeader11);
							arrWeeks.push(cHeader16);
							arrWeeks.push(cHeader17);
							arrWeeks.push(cHeader18);
							var sOutput;

							var weeks = that.arrHeader[9].header.split(".")[0];
							var currentweek = weeks.slice(1).replace(/^0+/, "");
							var currentyear = that.arrHeader[9].header.split(".")[1];
					    	var currentdate = new Date((currentyear),11,31);
						    var numberOfweeks = that.getWeekNumber(currentdate);
						
							var isLeapYear = numberOfweeks === 53;

							for (var l = currentweek; l <= numberOfweeks; l++) {
								oWeek = l;
								oYear = that.arrHeader[9].header.split(".")[1];
								if (oWeek < 10) {
									sOutput = "W0" + oWeek + "." + oYear;
								} else {
									sOutput = "W" + oWeek + "." + oYear;
								}
								arrWeeks.push(sOutput);
							}

							if (isLeapYear) {
								currentweek = currentweek - 1;
							}

							for (var m = 1; m < currentweek; m++) {
								oWeek = m;
								var year = that.arrHeader[9].header.split(".")[1];
								oYear = parseInt(year) + 1;
								if (oWeek < 10) {
									sOutput = "W0" + oWeek + "." + oYear;
								} else {
									sOutput = "W" + oWeek + "." + oYear;
								}
								arrWeeks.push(sOutput);
							}
							aComHeader = [];
							aComHeader = arrWeeks;
						}

						oBundle = that.getView().getModel("i18n").getResourceBundle();
						ErrorHeader = oBundle.getText("UploadHeaderNotValid");
						for (k = 0; k <= aComHeader.length; k++) {
							bBoole = cuploadHeaderList[k] === aComHeader[k];
							if (bBoole == 0) {
								MessageBox.error(ErrorHeader, {
									title: "Error",
									onClose: null
								});
								oAppCtx.UploadFlag = false;
								sap.ui.core.BusyIndicator.hide();
								return;
							}
						}
						// var arrRows = [];

						for (i = 1; i < rows.length; i++) {
							if (rows[i] !== "") {
								var selRow = rows[i];
								var selColum = null;
								if (selRow.indexOf(";") > -1) {
									selColum = selRow.split(";");
								} else {
									selColum = selRow.split(",");
								}

								var bodyJson = {};
								var blankValue = false;
								for (m = 0; m < selColum.length; m++) {
									if (m < 5) {
										if (selColum[m].length === 0) {
											blankValue = true;
											continue;
										}
									}

									var flColum = selColum[m].replace(/[^A-Za-z 0-9 \.,\?""!@#\$%\^&\*\(\)-_=\+;:<>\/\\\|\}\{\[\]`~]*/g, "");
									var objkey = that.arrHeader[m].header;
									if (objkey === "Material (MRP Area / Version)") {
										objkey = "MaterialID";
										bodyJson[objkey] = flColum;
									} else {
										if (objkey === "VersionActive") {
											// Version active contains I18n value of No or Yes in the selected language
											// the first regex would remove special characters in other language like ���
											// as there is an if check for the string value no regex is needed
											if (selColum[m] === oBundle.getText("No")) {
												bodyJson[objkey] = false;
											} else {
												bodyJson[objkey] = true;
											}
										} else {
											bodyJson[objkey] = flColum;
										}
									}

								}

								if (!blankValue) {
									that.arrColum.push(bodyJson);
									blankValue = false;
								}
							}
						}

						if (that.arrColum.length !== 0) {
							for (var t = 0; t < that.arrColum.length; t++) {
								that.arrColum[t]["MaterialID"] = that.arrColum[t].MaterialID + "\n" + " (" + that.arrColum[t].Plant + " / " + that.arrColum[
										t]
									.MRPArea + " / " + that.arrColum[t].Version + " / " + that.arrColum[t].ReqType + ")";
							}
							that.arrHeader.splice(1, 4);
							this.upldPeriodListModel = new sap.ui.model.json.JSONModel(upldPeriodList);

							var oModel = that.getOwnerComponent().getModel("pirModel");

							oModel.read("/AreaOfResponsibilitySet", {
								success: function (response) {
									var plantArray = response.results.map(function (a) {
										return a.Plant;
									});
									oAppCtx.detailData.plantFiltervalue = plantArray;
								},
								error: function (e) {
									// console.log("Error");
								}
							});

							// var oPlantCombo = sap.ui.getCore().byId(sAppId + "--listReportFilter-filterItemControl_BASIC-Plant");
							// var items = oPlantCombo.getItems();
							// var plantKeys = [];
							// for (var a = 0; a < items.length; a++) {
							// 	plantKeys.push(items[a].getKey());
							// }

							oAppCtx.detailData = {
								materialDetailRowData: that.arrColum,
								materialDetailColumnData: that.arrHeader,
								materialDetailPeriodList: this.upldPeriodListModel,
								sAppId: sAppId
							};
                           
							
							var oRouter = sap.ui.core.UIComponent.getRouterFor(that);

							var navKey1, navKey2;

							// if (oAppCtx.NavigationData) {
							// 	navKey1 = oAppCtx.NavigationData.navKey1;
							// 	navKey2 = oAppCtx.NavigationData.navKey2;
							// }

							// oRouter.navTo("PlannedIndepRqmt/to_PlnIndepRqmtObject", {
							// 	keys1: navKey1,
							// 	keys2: navKey2
							// });
							// sap.ui.core.BusyIndicator.hide();
							// that.uploadfrag().close();
							if (oAppCtx.NavigationData && oAppCtx.NavigationData.navKey1 && oAppCtx.NavigationData.navKey2) {
								oRouter.navTo("PlannedIndepRqmt/to_PlnIndepRqmtObject", {
									keys1: oAppCtx.NavigationData.navKey1,
									keys2: oAppCtx.NavigationData.navKey2
								});
							} else {
								that._oAORHandler.openWelcomeDialog();
							}
							sap.ui.core.BusyIndicator.hide();
							that.uploadfrag().close();

						} else {
							var ErrorHeader1 = oBundle.getText("UploadFileNoData");

							oAppCtx.UploadFlag = false;

							MessageBox.error(ErrorHeader1, {
								title: "Error",
								onClose: null
							});

							sap.ui.core.BusyIndicator.hide();

						}
					} else {
						oBundle = that.getView().getModel("i18n").getResourceBundle();
						ErrorHeader = oBundle.getText("IncorrectCSVFormat");
						for (k = 0; k <= aComHeader.length; k++) {
							bBoole = cuploadHeaderList[k] === aComHeader[k];
							if (bBoole == 0) {
								MessageBox.error(ErrorHeader, {
									title: "Error",
									onClose: null
								});
								oAppCtx.UploadFlag = false;
								sap.ui.core.BusyIndicator.hide();
								return;
							}
						}
					}
				}, delayInMilliSecond);
			}

		},

		isLeapYear: function (year) {

			return ((year % 4 === 0) && (year % 100 !== 0)) || (year % 400 === 0);

		},
		
		getWeekNumber: function (d) {
    
    		d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    		d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
    		
			var yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
		    var weekNo = Math.ceil(( ( (d - yearStart) / 86400000) + 1)/7);
    		if (weekNo == 53) {
    			weekNo = 53;
    		}else {
				weekNo = 52;
			}
			return weekNo;
		},

		getUploadNavigationKeys: function () {

			var oAppCtx = sap.ui.getCore().AppContext;
			if (!oAppCtx) {
				sap.ui.getCore().AppContext = new Object();
				oAppCtx = sap.ui.getCore().AppContext;
			}

			var oModel = that.getOwnerComponent().getModel("pirModel");

			oModel.read("/PlannedIndepRqmt?$top=1&$orderby=Product", {
				success: function (oData) {

					var nMaterialID, nPlant, nMRPArea, nReqType, nVersion, nReqSegment, nReqPlan, nPeriodType;

					nMaterialID = encodeURIComponent(oData.results[0].Product).replaceAll("'", "''"); //!, ', (, ), and *) are reserved characters it can happen that a product contains a single quote we need to deal with this as well.
					nPlant = oData.results[0].Plant;
					nMRPArea = encodeURIComponent(oData.results[0].MRPArea).replaceAll("'", "''");
					nReqType = oData.results[0].PlndIndepRqmtType;
					nVersion = oData.results[0].PlndIndepRqmtVersion;

					nReqSegment = oData.results[0].RequirementSegment;
					nReqPlan = oData.results[0].RequirementPlan;

					nPeriodType = oData.results[0].PeriodType;

					var plantStartDate = new Date();

					var plantStartYear = plantStartDate.getFullYear();
					var plantStartMonth = plantStartDate.getMonth();

					var onejan = new Date(plantStartYear, 0, 1);
					
					var currentWeekNumber = this.getWeek(plantStartDate);

					var plannedPeriod;

					if (nPeriodType === "M") {

						plantStartMonth = plantStartMonth + 1;

						if (plantStartMonth < 10) {
							plannedPeriod = plantStartYear + "0" + plantStartMonth;
						} else {
							plannedPeriod = plantStartYear + "" + plantStartMonth;
						}
					} else if (nPeriodType === "W") {

						if (currentWeekNumber < 10) {
							plannedPeriod = plantStartYear + "0" + currentWeekNumber;
						} else {
							plannedPeriod = plantStartYear + "" + currentWeekNumber;
						}
					}

					var navKey1 = "Product='" + nMaterialID + "',Plant='" + nPlant + "',MRPArea='" + nMRPArea + "',PlndIndepRqmtType='" +
						nReqType +
						"',PlndIndepRqmtVersion='" + nVersion + "',RequirementPlan='" + nReqPlan + "',RequirementSegment='" + nReqSegment + "'";

					var navKey2 = navKey1 + ",PlndIndepRqmtPeriod='" + plannedPeriod + "',PeriodType='" + nPeriodType + "'";

					oAppCtx.NavigationData = {
						navKey1: navKey1,
						navKey2: navKey2

					};

				}.bind(this),
				error: function (errorMessage) {
					var errorMessageText = errorMessage.message + " - " + errorMessage.statusText;
					sap.m.MessageBox.error(
						errorMessageText, {
							actions: sap.m.MessageBox.Action.CLOSE
						}
					);
				}
			});

		},
		
		getWeek: function (oDate) {
		  // Copy the date to avoid modifying the original object
		  var d = new Date(oDate);
		
		  // Set the date to the nearest Thursday (the ISO 8601 standard week start)
		  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
		
		  // Get the year of the Thursday
		  var year = d.getFullYear();
		
		  // Get the first day of the year
		  var yearStart = new Date(year, 0, 1);
		
		  // Check if the week belongs to the following year
		  if (year !== yearStart.getFullYear()) {
		    year = yearStart.getFullYear();
		    yearStart = new Date(year, 0, 1);
		  }
		
		  // Calculate the week number based on the Thursday and the year's first day
		  var weekNumber = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
		
		  return weekNumber;
		},


		goButtonPress: function () {
			sap.ui.getCore().byId(sAppId + "--listReportFilter-btnGo").firePress();
		},

		onSelect: function (oEvent) {

			oEvent.getSource().fireChange();
		},

		onSelectionChange: function (oEvent) {

			var oCustomControl = oEvent.getSource().getSelectedKey();
			var reachmonth = this.getView().byId("filtm");
			var reachweak = this.getView().byId("filtw");

			if (oCustomControl === "W") {
				reachmonth.setVisible(false);
				reachweak.setVisible(true);
			} else {
				reachmonth.setVisible(true);
				reachweak.setVisible(false);
			}
		},

		onBeforeRebindTableExtension: function (oEvent) {
			var oBindingParams = oEvent.getParameter("bindingParams");
			oBindingParams.parameters = oBindingParams.parameters || [];

			var oSmartTable = oEvent.getSource();
			var oSmartFilterBar = this.byId(oSmartTable.getSmartFilterId());
			if (oSmartFilterBar instanceof sap.ui.comp.smartfilterbar.SmartFilterBar) {
				var oCustomControl = oSmartFilterBar.getControlByKey("AccCurentpdrange");
				if (oCustomControl instanceof sap.m.MultiComboBox) {
					var vPriceRange = oCustomControl.getSelectedKeys();
					if (vPriceRange && vPriceRange.length > 0) {
						for (var i = 0; i < vPriceRange.length; i++) {
							if (vPriceRange[i] === "50") {
								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "LT", "50"));
							} else if (vPriceRange[i] === "75") {
								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "BT", "50", "75"));
							} else if (vPriceRange[i] === "100") {
								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "BT", "76", "100"));
							} else if (vPriceRange[i] === "125") {
								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "BT", "101", "125"));
							} else if (vPriceRange[i] === "126") {
								oBindingParams.filters.push(new sap.ui.model.Filter("DemandForecastAccuracyPercent", "GT", "125"));
							}
						}
					}
				}
			}

			var PeriodIndicator = oSmartFilterBar.getControlByKey("PeriodIndicator").getSelectedKey();
			var PeriodIndFilter = new sap.ui.model.Filter("PeriodType", "EQ", PeriodIndicator.trim());
			var oCustomControlLastPeriod = oSmartFilterBar.getControlByKey("AccLastPeriodRange");
			var vPeriodRange = oCustomControlLastPeriod.getSelectedKeys();
			oBindingParams.filters.push(PeriodIndFilter);
			if (PeriodIndicator === "W") {
				var reachWeekKey = oSmartFilterBar.getControlByKey("Reachweek").getSelectedKey();

				if (reachWeekKey && reachWeekKey.length > 0) {
					var reachWeekFilter = new sap.ui.model.Filter("NumberOfForecasts", "LE", reachWeekKey);
					oBindingParams.filters.push(reachWeekFilter);
				}

				if (oSmartFilterBar instanceof sap.ui.comp.smartfilterbar.SmartFilterBar) {
					if (oCustomControlLastPeriod instanceof sap.m.MultiComboBox) {
						if (vPeriodRange && vPeriodRange.length > 0) {
							for (i = 0; i < vPeriodRange.length; i++) {
								if (vPeriodRange[i] === "50") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "LT", "50"));
								} else if (vPeriodRange[i] === "75") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "BT", "50", "75"));
								} else if (vPeriodRange[i] === "100") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "BT", "76", "100"));
								} else if (vPeriodRange[i] === "125") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "BT", "101", "125"));
								} else if (vPeriodRange[i] === "126") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastWeekPct", "GT", "125"));
								}
							}
						}
					}
				}
			} else {
				var reachMonthKey = oSmartFilterBar.getControlByKey("Reachmonth").getSelectedKey();
				if (reachMonthKey && reachMonthKey.length > 0) {
					var reachMonthFilter = new sap.ui.model.Filter("NumberOfForecasts", "LE", reachMonthKey);
					oBindingParams.filters.push(reachMonthFilter);
				}

				if (oSmartFilterBar instanceof sap.ui.comp.smartfilterbar.SmartFilterBar) {
					if (oCustomControlLastPeriod instanceof sap.m.MultiComboBox) {
						if (vPeriodRange && vPeriodRange.length > 0) {
							for (i = 0; i < vPeriodRange.length; i++) {
								if (vPeriodRange[i] === "50") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "LT", "50"));
								} else if (vPeriodRange[i] === "75") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "BT", "50", "75"));
								} else if (vPeriodRange[i] === "100") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "BT", "76", "100"));
								} else if (vPeriodRange[i] === "125") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "BT", "101", "125"));
								} else if (vPeriodRange[i] === "126") {
									oBindingParams.filters.push(new sap.ui.model.Filter("DmndFcstAccuracyLastMonthPct", "GT", "125"));
								}
							}
						}
					}
				}
			}

		},
		UploadCancel: function () {
			this.uploadfrag().close();
		},

		onEditPIRPress: function (oEvent) {

			var sMatTableId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
			var oMatTable = sap.ui.getCore().byId(sMatTableId);

			var iMaxRowLimit = 50;
			if (oMatTable) {
				oMatTable.setGrowingThreshold(iMaxRowLimit);
			}

			var aContexts = this.extensionAPI.getSelectedContexts();

			var oView = this.getView();
			var periodType = oView.byId("PeriodIndicator-comboBox").getSelectedKey();

			var oAppCtx = sap.ui.getCore().AppContext;
			if (!oAppCtx) {
				sap.ui.getCore().AppContext = new Object();
				oAppCtx = sap.ui.getCore().AppContext;
			}

			oAppCtx.PIRData = {
				aContexts: aContexts,
				sAppId: sAppId,
				periodType: periodType
			};

			this.navigateToEditPIR();
		},

		onBeforeRendering: function (oEvent) {
			var sEditPIRId = sAppId + "--idEditButton";
			var pirButton = this.byId(sEditPIRId);
			pirButton.setEnabled(false);

			var sCreatePIRId = sAppId + "--idCreateButton";
			var createButton = this.byId(sCreatePIRId);
			createButton.setEnabled(false);

			var oSmartTable = sap.ui.getCore().byId(sAppId + "--listReport");
			this.hideFilterTabInP13nDialogSettings(oSmartTable);
		},

		/**
		 * Hides the filter tab in the P13nDialog of a SmartTable
		 * @param {sap.ui.comp.smarttable.SmartTable} oSmartTable - object of the SmartTable where the filter tab will be hidden. 
		 */
		hideFilterTabInP13nDialogSettings: function (oSmartTable) {
			oSmartTable.data("p13nDialogSettings", {
				filter: {
					visible: false
				}
			});
		},

		onPressCreatePIR: function (oEvent) {

			if (!this._oCreateDialog) {
				this._oCreateDialog = sap.ui.xmlfragment("zns.zf_ftp.pir_upload_program.ext.fragment.CreatePIR", this);
				this.getView().addDependent(this._oCreateDialog);
			}

			var oAppCtx = sap.ui.getCore().AppContext;
			if (!oAppCtx) {
				sap.ui.getCore().AppContext = new Object();
				oAppCtx = sap.ui.getCore().AppContext;
			}

			var reqSegLabel = sap.ui.getCore().byId("lblReqSeg");
			var reqSegInput = sap.ui.getCore().byId("reqSegListId");

			reqSegLabel.setVisible(false);
			reqSegInput.setVisible(false);
			reqSegInput.removeAllTokens();

			var sMatTableId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
			var oMatTable = sap.ui.getCore().byId(sMatTableId);

			var selectedItem = oMatTable.getSelectedItem().getBindingContext();
			var materialNumber = selectedItem.getProperty("Product");
			var selectedReqSegment = selectedItem.getProperty("RequirementSegment");

			materialNumber = decodeURIComponent(decodeURIComponent(materialNumber));

			var oProductFilter = new sap.ui.model.Filter("Product", sap.ui.model.FilterOperator.EQ, materialNumber.trim());

			var oModel = this.getOwnerComponent().getModel("pirModel");

			var reqactv = sap.ui.getCore().byId("versionActvId");

			var selectedVersionStatus = selectedItem.getProperty("PlndIndepRqmtIsActive");
			if (selectedVersionStatus === "X") {
				reqactv.setState(true);
			} else {
				reqactv.setState(false);
			}
			//end 
			oModel.read("/RequirementSegment", {
				filters: [
					oProductFilter
				],
				success: function (oData) {
					var oResults = oData.results;
					if (oResults.length) {
						reqSegLabel.setVisible(true);
						reqSegInput.setVisible(true);
						var reqSegModel = new sap.ui.model.json.JSONModel(oResults);
						oAppCtx.detailData = {
							regSegmentList: reqSegModel
						};

						if (selectedReqSegment) {
							var token = [];

							token.push(new sap.m.Token({
								key: selectedReqSegment,
								text: selectedReqSegment
							}));
							reqSegInput.setTokens(token);

						}
					}
				},
				error: function (errorMessage) {}
			});

			var selectedReqType = selectedItem.getProperty("PlndIndepRqmtType");

			var selectedReqPlan = selectedItem.getProperty("RequirementPlan");

			var versionInput = sap.ui.getCore().byId("versionListId");
			versionInput.setSelectedKey("");

			var reqTypeInput = sap.ui.getCore().byId("reqTypeListId");
			reqTypeInput.setSelectedKey(selectedReqType);
			//--- Disable manual input
			reqTypeInput.addDelegate({
				onAfterRendering: function (evt) {
					var oSrc = evt.srcControl;
					oSrc.$().find("input").attr("readonly", true);
				}
			});

			var reqPlanInput = sap.ui.getCore().byId("reqPlanSelId");
			reqPlanInput.setValue(selectedReqPlan);
			sap.ui.getCore().byId("createEditPIRButtonId").setEnabled(true);
			this._oCreateDialog.open();
		},
		onCreatePIRCancel: function (oEvent) {
			var reqPlanInput = sap.ui.getCore().byId("reqPlanSelId");
			reqPlanInput.setValue("");
			reqPlanInput.setValueState("None");

			var versionInput = sap.ui.getCore().byId("versionListId");
			versionInput.setValue("");
			versionInput.setValueState("None");

			var reqTypeInput = sap.ui.getCore().byId("reqTypeListId");
			reqTypeInput.setValue("");
			reqTypeInput.setValueState("None");

			sap.ui.getCore().byId("createEditPIRButtonId").setEnabled(false);

			this._oCreateDialog.close();
		},

		onVersionListChange: function () {
			var versionControlID = sap.ui.getCore().byId("versionListId");

			versionControlID.setValueState(sap.ui.core.ValueState.None);
			versionControlID.setValueStateText("Select the Version");
			sap.ui.getCore().byId("createEditPIRButtonId").setEnabled(true);
		},
		
		onLiveChangeInput: function (oEvent) {
			var oValue = oEvent.getParameter("value");
			var rexValue = /^[a-zA-Z0-9������_ -]*$/g;
			if (!oValue.match(rexValue)) {
				sap.ui.getCore().byId("reqPlanSelId").setValueState(sap.ui.core.ValueState.Error);
				sap.ui.getCore().byId("createEditPIRButtonId").setEnabled(false);
			} else {
				sap.ui.getCore().byId("reqPlanSelId").setValueState(sap.ui.core.ValueState.None);
			}
		},

		onPressCreateEditPIR: function (oEvent) {

			var oBundle = that.getView().getModel("i18n").getResourceBundle();
			var aContexts = this.extensionAPI.getSelectedContexts();

			var oView = this.getView();
			var periodType = oView.byId("PeriodIndicator-comboBox").getSelectedKey();

			var version = sap.ui.getCore().byId("versionListId").getSelectedKey();
			var reqType = sap.ui.getCore().byId("reqTypeListId").getSelectedKey();

			var reqPlan = encodeURIComponent(sap.ui.getCore().byId("reqPlanSelId").getValue());

			var reqSegTokens = sap.ui.getCore().byId("reqSegListId").getTokens();
			var reqSeg;

			var sMatTableId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
			var oMatTable = sap.ui.getCore().byId(sMatTableId);

			var selectedItem = oMatTable.getSelectedItem().getBindingContext();

			var selectedReqSegment = selectedItem.getProperty("RequirementSegment");

			if (sap.ui.getCore().byId("reqSegListId").getVisible()) {
				if (reqSegTokens[0]) {
					reqSeg = reqSegTokens[0].getText();
				} else {
					reqSeg = "";
				}
			} else {
				if (selectedReqSegment) {
					reqSeg = selectedReqSegment;
				} else {
					reqSeg = "";
				}
			}

			var versionControlID = sap.ui.getCore().byId("versionListId");

			if (!version) {

				var versionErrorMsgText = oBundle.getText("VersionErrorMessageText");

				versionControlID.setValueState(sap.ui.core.ValueState.Error);
				versionControlID.setValueStateText(versionErrorMsgText);

			} else {

				versionControlID.setValueState(sap.ui.core.ValueState.None);
				versionControlID.setValueStateText("");

				var oAppCtx = sap.ui.getCore().AppContext;
				if (!oAppCtx) {
					sap.ui.getCore().AppContext = new Object();
					oAppCtx = sap.ui.getCore().AppContext;
				}

				oAppCtx.CreateFlag = true;
				var verAct = sap.ui.getCore().byId("versionActvId").getState();

				oAppCtx.PIRData = {
					aContexts: aContexts,
					sAppId: sAppId,
					periodType: periodType,
					version: version,
					reqType: reqType,
					reqPlan: reqPlan,
					reqSeg: reqSeg,
					verAct: verAct
				};

				this.navigateToEditPIR();
			}
		},

		navigateToEditPIR: function (oEvent) {

			var oView = this.getView();
			var aContexts = this.extensionAPI.getSelectedContexts();

			if (aContexts.length > 0) {
				var jsonModel = new sap.ui.model.json.JSONModel(aContexts);
				sap.ui.getCore().setModel(jsonModel);
			}

			var nMaxLength = aContexts.length - 1;
			var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
			var keys1 = jsonModel.getData()[nMaxLength].sPath.split("(")[1].slice(0, -1);
			var plannedPeriod;
			var periodType = oView.byId("PeriodIndicator-comboBox").getSelectedKey();
			var plantStartDate = new Date();
			var plantStartYear = plantStartDate.getFullYear();
			var plantStartMonth = plantStartDate.getMonth();

			var onejan = new Date(plantStartYear, 0, 1);
			var currentWeekNumber = this.getWeek(plantStartDate);
			if (periodType === "M") {
				plantStartMonth = plantStartMonth + 1;
				if (plantStartMonth < 10) {
					plannedPeriod = plantStartYear + "0" + plantStartMonth;
				} else {
					plannedPeriod = plantStartYear + "" + plantStartMonth;
				}
			} else if (periodType === "W") {

				if (currentWeekNumber < 10) {
					plannedPeriod = plantStartYear + "0" + currentWeekNumber;
				} else {
					plannedPeriod = plantStartYear + "" + currentWeekNumber;
				}
			}

			var keys2 = keys1 + ",PlndIndepRqmtPeriod='" + plannedPeriod + "',PeriodType='" + periodType + "'";

			oRouter.navTo("PlannedIndepRqmt/to_PlnIndepRqmtObject", {
				keys1: keys1,
				keys2: keys2
			});
		},

		handleValueHelp: function (oEvent) {
			var sInputValue = oEvent.getSource().getValue();
			this.reqSegnputId = oEvent.getSource().getId();
			var oAppCtx = sap.ui.getCore().AppContext;
			var reqSegmentlList;

			if (oAppCtx.detailData) {
				reqSegmentlList = oAppCtx.detailData.regSegmentList;
			}

			if (!this._reqSegValueHelpDialog) {
				this._reqSegValueHelpDialog = sap.ui.xmlfragment(
					"zns.zf_ftp.pir_upload_program.ext.fragment.RequirementSegmentSelection",
					this
				);

				this.getView().addDependent(this._reqSegValueHelpDialog);
			}

			var reqSegList = sap.ui.getCore().byId("requirementSegmentListTable");
			reqSegList.setModel(reqSegmentlList);

			var reqSegListId = sap.ui.getCore().byId("reqSegListId");
			reqSegListId.setModel(reqSegmentlList, "reqSegLis");

			this._reqSegValueHelpDialog.getBinding("items").filter([new Filter(
				"PlndIndepRqmtSegment",
				sap.ui.model.FilterOperator.Contains, sInputValue.trim()
			)]);

			this._reqSegValueHelpDialog.open(sInputValue);
		},

		handleSearch: function (oEvent) {
			var sValue = oEvent.getParameter("value");
			var oSegmentFilter = new Filter("PlndIndepRqmtSegment", sap.ui.model.FilterOperator.Contains, sValue);
			var oSegmenationFilter = new Filter("PlndIndepRqmtSegmentationText", sap.ui.model.FilterOperator.Contains, sValue);

			var reqSegSearchFilter = [];

			var oDataFilter = new sap.ui.model.Filter({
				filters: [oSegmentFilter, oSegmenationFilter],
				and: false
			});

			reqSegSearchFilter.push(oDataFilter);

			var oBinding = oEvent.getSource().getBinding("items");
			oBinding.filter([reqSegSearchFilter]);
		},

		handleClose: function (oEvent) {
			var aContexts = oEvent.getParameter("selectedContexts");
			var token = [];

			sap.ui.getCore().byId("reqSegListId").updateInputField("");
			sap.ui.getCore().byId("reqSegListId").setValueState(sap.ui.core.ValueState.None);

			if (aContexts && aContexts.length) {
				var productInput = sap.ui.getCore().byId(this.reqSegnputId);
				for (var i = 0; i < aContexts.length; i++) {
					token.push(new sap.m.Token({
						key: aContexts[i].getObject().PlndIndepRqmtSegment,
						text: aContexts[i].getObject().PlndIndepRqmtSegment
					}));
					productInput.setTokens(token);
				}
			}
			oEvent.getSource().getBinding("items").filter([]);
		}
	});
});