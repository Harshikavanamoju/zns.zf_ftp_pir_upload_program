/*
 * Copyright (C) 2009-2024 SAP SE or an SAP affiliate company. All rights reserved.
 */
sap.ui.define([
	"sap/ui/core/mvc/Controller"
], function (Controller) {
	"use strict";
	var that;
	var quantityErrorFlag;
	var viewId;
	var gDirty;
	return Controller.extend("zns.zf_ftp.pir_upload_program.ext.controller.pirData", {

		onInit: function (oEvent) {
			gDirty = false;

			that = this;
			viewId = this.getView().getId();
			this.oTable = sap.ui.getCore().byId(viewId + "--idProductsTable");
			this.oEditableTemplate = new sap.m.ColumnListItem({
				cells: [
					new sap.m.ObjectIdentifier({
						title: "{PlndIndepRqmtPeriod}"
					}),
					new sap.m.Text({
						text: "{UnitOfMeasure}"
					}), new sap.m.Input({
						value: "{PlannedQuantity}",
						type: sap.m.InputType.Number,
						liveChange: this.onLive
					}), new sap.m.Text({
						text: "{WithdrawalQuantity}"
					}), new sap.m.Text({
						text: "{SalesVolumeQuantity}"
					}), new sap.m.Text({
						text: "{DemandForecastAccuracyPercent}{MaterialBaseUnit}"
					}), new sap.m.Text({
						text: "{ForecastQuantity}"
					}), new sap.m.Text({
						text: "{PlndIndepRqmtForecastAccPct}{MaterialBaseUnit}"
					})
				]
			});

			this.oReadOnlyTemplate = new sap.m.ColumnListItem({
				cells: [
					new sap.m.ObjectIdentifier({
						title: "{PlndIndepRqmtPeriod}"
					}), new sap.m.Text({
						text: "{UnitOfMeasure}"
					}), new sap.m.Text({
						text: {
							path: "PlannedQuantity",
							type: "sap.ui.model.type.Float"
						}
					}), new sap.m.Text({
						text: "{WithdrawalQuantity}"
					}), new sap.m.Text({
						text: "{SalesVolumeQuantity}"
					}), new sap.m.Text({
						text: "{DemandForecastAccuracyPercent}{MaterialBaseUnit}"
					}), new sap.m.Text({
						text: "{ForecastQuantity}"
					}), new sap.m.Text({
						text: "{PlndIndepRqmtForecastAccPct}{MaterialBaseUnit}"
					})
				]
			});

			var i18nModel = new sap.ui.model.resource.ResourceModel({
				bundleName: "zns.zf_ftp.pir_upload_program.i18n.i18n"
			});
			this.getView().setModel(i18nModel, "i18n");

			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var warningMessage;
			var actionButtontext = oBundle.getText("ActionButtonBackUnSaveData");
			warningMessage = oBundle.getText("UnSavedDataMessageBack");

			this.getOwnerComponent().getService("ShellUIService").then(function (oShellService) {
				//handle the nav back event 
				oShellService.setBackNavigation(function () {
					//either do nothing to disable it, or add your own nav back logic for having the navigation
					var dirtyFlag = sap.ushell.Container.getDirtyFlag();
					if (dirtyFlag) {
						sap.m.MessageBox.warning(
							warningMessage, {
								actions: [actionButtontext, sap.m.MessageBox.Action.CANCEL],
								onClose: function (sAction) {
									if (sAction !== "CANCEL") {
										sap.ushell.Container.setDirtyFlag(false);
										that.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
										if (oAppCtx) {
											oAppCtx.back = true;
										}
										window.history.go(-1);
										var oTabl = sap.ui.getCore().byId(viewId + "--idProductsTable");
										oTabl.bindItems({
											path: "/results/",
											template: that.oReadOnlyTemplate
										}).setKeyboardMode("Navigation");
									}
								}
							}
						);
					} else {
						if (oAppCtx) {
							oAppCtx.back = true;
						}
						window.history.go(-1);
					}

				});
			});

			var oAppCtx = sap.ui.getCore().AppContext;

			if (oAppCtx) {
				if (!oAppCtx.attached) {
					oAppCtx.attached = true;
				}
			}

			var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
			oRouter.getRoute("PlannedIndepRqmtquery").attachMatched(this._onRouteMatched, this);

			this.onNavtoDetailPressed();

		},

		onNavtoDetailPressed: function () {

			var oAppCtx = sap.ui.getCore().AppContext;

			if (!oAppCtx) {
				sap.ui.getCore().AppContext = new Object();
				oAppCtx = sap.ui.getCore().AppContext;
			}

			oAppCtx.PIRData = {
				pIRId: viewId

			};

			var oRouter = sap.ui.core.UIComponent.getRouterFor(this);

			if (oRouter !== undefined) {
				var service_key = oRouter._oRouter._prevMatchedRequest.split("?")[0];

				var service_to =
					"to_PlnIndepRqmtObject?$select=PlndIndepRqmtPeriod%2cPlannedQuantity%2cUnitOfMeasure%2cSalesVolumeQuantity%2cWithdrawalQuantity%2cDemandForecastAccuracyPercent%2cMaterialBaseUnit%2cForecastQuantity%2cPlndIndepRqmtForecastAccPct%2cProduct%2cPlant%2cMRPArea%2cPlndIndepRqmtType%2cPlndIndepRqmtVersion%2cRequirementPlan%2cRequirementSegment%2cPeriodType&$inlinecount=allpages";

				var service = service_key + service_to;
			}

			var oModel = this.getOwnerComponent().getModel("pirModel");

			var oODataJSONModel = new sap.ui.model.json.JSONModel();

			var oResTable = sap.ui.getCore().byId(viewId + "--idProductsTable");

			if (service_key) {
				oModel.read(service, null, null, false, function (oData, Response) {
					oODataJSONModel.setData(oData);
					if (oData) {
						for (var i = 0; i < oData.results.length; i++) {
							var qty = oData.results[i].PlannedQuantity;
							if (qty > 1) {
								oData.results[i].editable = false;
							} else {
								oData.results[i].editable = true;
							}
						}
					}
				}, function (oResponse) {
	
				});
			} else {
				oODataJSONModel.setData({});
			}

			oResTable.setModel(oODataJSONModel);

			var oTabl = sap.ui.getCore().byId(viewId + "--idProductsTable");

			oTabl.bindItems({
				path: "/results/",
				template: that.oReadOnlyTemplate
			}).setKeyboardMode("Navigation");

			var actionButId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--action::EditBtn";
			var oActionBut = sap.ui.getCore().byId(actionButId);
			oActionBut.setType(sap.m.ButtonType.Emphasized);

			oActionBut.setVisible(true);
			sap.ushell.Container.setDirtyFlag(false);
			this.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
			sap.ui.getCore().byId(viewId + "--chartContainer").updateChartContainer();

			var oChartModel = this.getOwnerComponent().getModel("pirModel");

			var oDataChartJSONModel = new sap.ui.model.json.JSONModel();
			var chartService_to = "to_PlndIndepRqmtCht?$skip=0&$top=100&$inlinecount=allpages";
			var chartService = service_key + chartService_to;

			var oVizFrame = sap.ui.getCore().byId(viewId + "--idVizFrame");

			if (service_key) {
				oChartModel.read(chartService, null, null, false, function (oData, Response) {
					oDataChartJSONModel.setData(oData);
				}, function (oResponse) {});
			} else {
				oDataChartJSONModel.setData({});
			}

			oVizFrame.setModel(oDataChartJSONModel);

			if (oDataChartJSONModel.getData().results !== undefined) {
				for (var i = 6; i < oDataChartJSONModel.getData().results.length; i++) {
					switch (i) {
					case 6:
						var P7 = oDataChartJSONModel.getData().results[i].PlndIndepRqmtPeriod;
						break;
					case 7:
						var P8 = oDataChartJSONModel.getData().results[i].PlndIndepRqmtPeriod;
						break;
					case 8:
						var P9 = oDataChartJSONModel.getData().results[i].PlndIndepRqmtPeriod;
						break;
					case 9:
						var P10 = oDataChartJSONModel.getData().results[i].PlndIndepRqmtPeriod;
						break;
					case 10:
						var P11 = oDataChartJSONModel.getData().results[i].PlndIndepRqmtPeriod;
						break;
					case 11:
						var P12 = oDataChartJSONModel.getData().results[i].PlndIndepRqmtPeriod;
						break;
					}
				}

			}

			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var yAxisTitle = oBundle.getText("yAxisTitle");
			var actualLegendItem = oBundle.getText("actualLegendItem");
			var forecastLegendItem = oBundle.getText("forecastLegendItem");

			oVizFrame.setVizProperties({
				title: {
					visible: false
				},
				valueAxis: {
					title: {
						text: yAxisTitle
					}
				},
				plotArea: {
					dataPoint: {
						stroke: {
							color: "transparent"
						}
					},
					dataPointStyle: {
						rules: [{
							dataContext: [{
								Actual: "*"
							}],
							properties: {
								"color": "sapUiChartPaletteQualitativeHue1"
							},
							displayName: {
								"actualColor": actualLegendItem
							},
							dataName: {
								"Actual": actualLegendItem
							}
						}, {
							dataContext: [{
								Period: { in : [P7, P8, P9, P10, P11, P12]
								},
								Actual: "*"
							}],
							properties: {
								"color": "sapUiChartPaletteQualitativeHue1",
								"pattern": "diagonalLightStripe"
							},
							displayName: {
								"actualColor": forecastLegendItem
							},
							dataName: {
								"Actual": forecastLegendItem
							}
						}]
					}
				}
			});

			var oPopOver = sap.ui.getCore().byId(viewId + "--idPopOver");
			oPopOver.connect(oVizFrame.getVizUid());
		},

		_onRouteMatched: function (oEvent) {
			if (!this.getOwnerComponent().getModel("stateModel").getProperty("/changeMode")) {
				this.onNavtoDetailPressed();
			}
		},

		onEdit: function () {
			this.rebindTable(this.oEditableTemplate, "Edit");
		},

		onCancel: function (oObjectPageController) {

			var fFooterId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--template::ObjectPage::FooterToolbar";
			var oFooter = sap.ui.getCore().byId(fFooterId);

			var actionButId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--action::EditBtn";
			var oActionBut = sap.ui.getCore().byId(actionButId);

			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var switchExist;
			var unSavedDataMessage = oBundle.getText("UnSavedDataLostMessage");

			var dirtyFlag = sap.ushell.Container.getDirtyFlag();
			var oTabl = sap.ui.getCore().byId(viewId + "--idProductsTable");
			if (dirtyFlag || this.getOwnerComponent().getModel("stateModel").getProperty("/changeMode")) {
				sap.m.MessageBox.warning(
					unSavedDataMessage, {
						actions: [sap.m.MessageBox.Action.OK, sap.m.MessageBox.Action.CANCEL],
						onClose: function (sAction) {
							if (sAction !== "CANCEL") {
								sap.ushell.Container.setDirtyFlag(false);
								that.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
								oFooter.setVisible(false);
								oActionBut.setVisible(true);

								oTabl.bindItems({
									path: "/results/",
									template: that.oReadOnlyTemplate
								}).setKeyboardMode("Navigation");

								//changes for version active button reset
								switchExist = sap.ui.getCore().byId("switchBtn");
								if (switchExist) {
									var group = sap.ui.getCore().byId(
										"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::GroupElement"
									);
									var arr = group.getElements();
									group.removeElement(arr[0]);
									var statusField = sap.ui.getCore().byId(
										"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::Field"
									);
									var statusTxt = statusField.getInnerControls()[0];

									statusTxt.setVisible(true);
									switchExist.destroy(true);
								}
								//end
								that.fnPir(oObjectPageController);

							}
						}
					}
				);
			} else {

				oFooter.setVisible(false);
				oActionBut.setVisible(true);

				switchExist = sap.ui.getCore().byId("switchBtn");
				if (switchExist) {
					var group = sap.ui.getCore().byId(
						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::GroupElement"
					);
					var arr = group.getElements();
					group.removeElement(arr[0]);
					var statusField = sap.ui.getCore().byId(
						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::Field"
					);
					var statusTxt = statusField.getInnerControls()[0];

					statusTxt.setVisible(true);
					switchExist.destroy(true);
				}
				oTabl.bindItems({
					path: "/results/",
					template: that.oReadOnlyTemplate
				}).setKeyboardMode("Navigation");
			}

		},

		fnPir: function (oObjectPageController) {
			var oRouter = sap.ui.core.UIComponent.getRouterFor(this);

			var service_key = oRouter._oRouter._prevMatchedRequest.split("?")[0];

			var service_to =
				"/to_PlnIndepRqmtObject?$select=PlndIndepRqmtPeriod%2cPlannedQuantity%2cUnitOfMeasure%2cSalesVolumeQuantity%2cWithdrawalQuantity%2cDemandForecastAccuracyPercent%2cMaterialBaseUnit%2cForecastQuantity%2cPlndIndepRqmtForecastAccPct%2cProduct%2cPlant%2cMRPArea%2cPlndIndepRqmtType%2cPlndIndepRqmtVersion%2cRequirementPlan%2cRequirementSegment%2cPeriodType&$inlinecount=allpages";

			var service = service_key + service_to;

			var oModel = this.getOwnerComponent().getModel("pirModel");
			var oODataJSONModel = new sap.ui.model.json.JSONModel();

			var oResTable = sap.ui.getCore().byId(viewId + "--idProductsTable");

			oModel.read(service, null, null, false, function (oData, Response) {
				oODataJSONModel.setData(oData);
				oResTable.setModel(oODataJSONModel);
				if (oData) {
					for (var i = 0; i < oData.results.length; i++) {
						var qty = oData.results[i].PlannedQuantity;
						if (qty > 1) {
							oData.results[i].editable = false;
						} else {
							oData.results[i].editable = true;
						}
					}
				}
			}, function (oResponse) {});

		},

		onSave: function (oObjectPageController) {

			var oTable = sap.ui.getCore().byId(viewId + "--idProductsTable");

			var switchExist, group, arr, respData, statusTxt;
			//---------- Check if still error present
			var modelData = oTable.getModel().getData();
			var oBundle = this.getView().getModel("i18n").getResourceBundle();

			if (modelData.results !== undefined) {
				for (var i = 0; i < modelData.results.length; i++) {

					var pQty = modelData.results[i].PlannedQuantity;

					var inValidQuantity = this.checkInValidQuantity(pQty);

					var warningMessage = oBundle.getText("InvalidEntryMessageMultiple");

					if (inValidQuantity) {

						sap.m.MessageBox.warning(
							warningMessage, {
								actions: [sap.m.MessageBox.Action.OK],
								emphasizedAction: sap.m.MessageBox.Action.OK
							}
						);
						return;
					}
				}
			}
			//-----------------------------------

			var dirtyFlag = sap.ushell.Container.getDirtyFlag();

			var fFooterId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--template::ObjectPage::FooterToolbar";
			var oFooter = sap.ui.getCore().byId(fFooterId);
			oFooter.setVisible(false);

			var actionButId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--action::EditBtn";
			var oActionBut = sap.ui.getCore().byId(actionButId);
			oActionBut.setVisible(true);

			if (this.getOwnerComponent().getModel("stateModel").getProperty("/changeMode") === false && dirtyFlag === false) {
				if (gDirty) {
					gDirty = false;
				} else {

					switchExist = sap.ui.getCore().byId("switchBtn");
					if (switchExist) {
						group = sap.ui.getCore().byId(
							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::GroupElement"
						);
						arr = group.getElements();
						group.removeElement(arr[0]);
						var statusField = sap.ui.getCore().byId(
							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::Field"
						);
						statusTxt = statusField.getInnerControls()[0];
						statusTxt.setVisible(true);
						switchExist.destroy(true);
					}
					this.rebindTable(this.oReadOnlyTemplate, "Navigation");
					sap.m.MessageToast.show(oBundle.getText("NoChangeMadeText"));
					gDirty = false;
					return;

				}
			}
			gDirty = false;
			sap.ushell.Container.setDirtyFlag(false);
			this.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
			oTable.setBusy(true);
			this.rebindTable(this.oReadOnlyTemplate, "Navigation");
			var oTabModel = oTable.getModel();
			var oData = oTabModel.getData();
			var arrResult = oData.results;

			var oModel = this.getOwnerComponent().getModel("pirModel");

			var batchChanges = [];
			var newMaterialHeader = {};
			var item = [];
			//var respData;
			var period, verStatus;
			var verStatusTxt = sap.ui.getCore().byId("switchBtn").getState();
			if (verStatusTxt === true) {
				verStatus = "X";
			} else {
				verStatus = " ";
			}
			for (var k = 0; k < arrResult.length; k++) {
				var newItemEntry = {};
				newMaterialHeader.Product = arrResult[k].Product;
				newMaterialHeader.Plant = arrResult[k].Plant;
				newMaterialHeader.MRPArea = encodeURIComponent(arrResult[k].MRPArea); //change
				newMaterialHeader.PlndIndepRqmtType = arrResult[k].PlndIndepRqmtType;
				newMaterialHeader.PlndIndepRqmtVersion = arrResult[k].PlndIndepRqmtVersion;
				newMaterialHeader.RequirementPlan = arrResult[k].RequirementPlan;
				newMaterialHeader.PlndIndepRqmtIsActive = verStatus;
				newMaterialHeader.RequirementSegment = arrResult[k].RequirementSegment;
				newMaterialHeader.PlndIndepRqmtLastChgdDateTime = "\/Date(1521535228211)\/";

				newItemEntry.Product = newMaterialHeader.Product;
				newItemEntry.Plant = newMaterialHeader.Plant;
				newItemEntry.MRPArea = newMaterialHeader.MRPArea;
				newItemEntry.PlndIndepRqmtType = newMaterialHeader.PlndIndepRqmtType;
				newItemEntry.PlndIndepRqmtVersion = newMaterialHeader.PlndIndepRqmtVersion;
				newItemEntry.RequirementPlan = newMaterialHeader.RequirementPlan;
				newItemEntry.RequirementSegment = newMaterialHeader.RequirementSegment;
				period = arrResult[k].PlndIndepRqmtPeriod;

				newItemEntry.PlndIndepRqmtPeriod = period.substr(4, period.length) + period.substr(1, 2);

				newItemEntry.PeriodType = arrResult[k].PeriodType;
				newItemEntry.PlannedQuantity = arrResult[k].PlannedQuantity;

				if (newItemEntry.PlannedQuantity === "") {
					newItemEntry.PlannedQuantity = "0";
				}

				newItemEntry.PlndIndepRqmtLastChgdDateTime = "\/Date(1521535228211)\/";

				item.push(newItemEntry);
			}

			if (item.length > 0) {
				newMaterialHeader.to_PlndIndepRqmtItem = item;
				batchChanges.push(oModel.createBatchOperation("PlannedIndepRqmt", "POST", newMaterialHeader));
				item = [];
			}

			if (batchChanges.length > 0) {
				oModel.addBatchChangeOperations(batchChanges);
				oModel.submitBatch(function (resData) {

					oTable.setBusy(false);
					if (resData.__batchResponses[0].response) {
						var arrResponse = JSON.parse(resData.__batchResponses[0].response.body);
						// var severity = arrResponse[15];
						// var message = arrResponse[13];
						// var sMsg = severity + "\n" + message + "#" + batchChanges.length + oBundle.getText("RecordsText");
						var sMsg = arrResponse.error.message.value;
						
						sap.m.MessageBox.success(
							sMsg, {
								icon: sap.m.MessageBox.Icon.ERROR,

								title: oBundle.getText("ErrorTitle"),
								actions: [sap.m.MessageBox.Action.OK],
								onClose: function (oAction) {

									switchExist = sap.ui.getCore().byId("switchBtn");
									if (switchExist) {
										group = sap.ui.getCore().byId(
											"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::GroupElement"
										);
										arr = group.getElements();
										group.removeElement(arr[0]);
										statusField = sap.ui.getCore().byId(
											"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::Field"
										);
										statusTxt = statusField.getInnerControls()[0];
										statusTxt.setVisible(true);
										switchExist.destroy(true);
									}
								}
							}
						);
					} else if (resData.__batchResponses[0].__changeResponses) {
						respData = resData.__batchResponses[0];
						var arrResp = respData.__changeResponses;

						for (var p = 0; p < arrResp.length; p++) {
							var rec = arrResp[p].headers;
							var arrKeys = Object.keys(rec);
							var errFound = false;
							var errorFlag = false;
							var errIdx = 0;

							var data = arrResp[p].data;
							if (data) {
								item = {};
								item.Product = data.Product;
								item.Plant = data.Plant;
								item.MRPArea = data.MRPArea;
								item.PlndIndepRqmtVersion = data.PlndIndepRqmtVersion;
								item.PlndIndepRqmtType = data.PlndIndepRqmtType;
								item.RequirementPlan = data.RequirementPlan;
								item.RequirementSegment = data.RequirementSegment;
							}

							for (var j = 0; j < arrKeys.length; j++) {
								if (arrKeys[j] === "sap-message") {
									errFound = true;
									errIdx = j;
									break;
								}
							}

							if (errFound) {
								var arrValues = Object.keys(rec).map(function (e) {
									return rec[e];
								});

								var arrVal = arrValues[errIdx];
								if (arrVal.search(/error/i) !== -1) {
									errorFlag = true;
									var errStatus = arrVal.split('":"');
									if (errStatus.length > 2) {
										var errMsg = arrVal.split('":"')[2];
										errMsg = errMsg.replace(/&|_/g, " ");
										errMsg = errMsg.split(",")[0];

										var matDet = item.Product + " ( " + item.Plant + " / " + item.MRPArea + " / " + item.PlndIndepRqmtVersion + " / " +
											item
											.PlndIndepRqmtType +
											" )";
										errMsg = matDet + " " + errMsg;
										var loginLanguage = sap.ui.getCore().getConfiguration().getLanguage().toUpperCase();
										if (loginLanguage !== 'EN') {
											errMsg = decodeURIComponent(JSON.parse('"' + errMsg.replace(/\"/g, '\\"') + '"'));

										}

									}
								}

							}
						}

						respData = resData.__batchResponses[0].__changeResponses[0].statusCode;
						if (respData === '201' && errorFlag === false) {
							sap.m.MessageToast.show(oBundle.getText("SaveSuccessMessage"));

							var rId =
								"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::NumberOfForecasts::Field";
							var oReach = sap.ui.getCore().byId(rId);
							var oModels = oReach.getModel();
							oModels.refresh();

							switchExist = sap.ui.getCore().byId("switchBtn");
							if (switchExist) {

								group = sap.ui.getCore().byId(
									"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::GroupElement"
								);
								arr = group.getElements();
								group.removeElement(arr[0]);
								statusField = sap.ui.getCore().byId(
									"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::Field"
								);
								statusTxt = statusField.getInnerControls()[0];

								var btnState = sap.ui.getCore().byId("switchBtn").getState();
								if (btnState === true) {
									if (statusTxt.getMetadata().getName() === "sap.ui.comp.smartfield.DisplayComboBox") {
										statusTxt.setValue(oBundle.getText("Yes"));
									} else {
										statusTxt.setText(oBundle.getText("Yes"));
									}
									statusTxt.setVisible(true);
								} else {
									if (statusTxt.getMetadata().getName() === "sap.ui.comp.smartfield.DisplayComboBox") {
										statusTxt.setValue(oBundle.getText("No"));
									} else {
										statusTxt.setText(oBundle.getText("No"));
									}
									statusTxt.setVisible(true);
								}
								switchExist.destroy(true);
							}
						} else if (errorFlag === true) {
							oTable.setBusy(false);
							var oTabl = sap.ui.getCore().byId(viewId + "--idProductsTable");
							sap.m.MessageBox.error(
								errMsg, {
									actions: sap.m.MessageBox.Action.CLOSE,
									onClose: function () {
										sap.ushell.Container.setDirtyFlag(false);
										that.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
										oFooter.setVisible(false);
										oActionBut.setVisible(true);

										oTabl.bindItems({
											path: "/results/",
											template: that.oReadOnlyTemplate
										}).setKeyboardMode("Navigation");

										//changes for version active button reset
										switchExist = sap.ui.getCore().byId("switchBtn");
										if (switchExist) {
											group = sap.ui.getCore().byId(
												"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::GroupElement"
											);
											arr = group.getElements();
											group.removeElement(arr[0]);
											statusField = sap.ui.getCore().byId(
												"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::Field"
											);
											statusTxt = statusField.getInnerControls()[0];

											statusTxt.setVisible(true);
											switchExist.destroy(true);
										}
										that.fnPir(oObjectPageController);

									}
								}
							);
						}
					}
				}, function (err) {
					oTable.setBusy(false);
					sap.m.MessageBox.error(
						"PIR not Saved", {
							actions: sap.m.MessageBox.Action.CLOSE
						}
					);

					switchExist = sap.ui.getCore().byId("switchBtn");
					if (switchExist) {

						group = sap.ui.getCore().byId(
							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::GroupElement"
						);
						arr = group.getElements();
						group.removeElement(arr[0]);
						statusField = sap.ui.getCore().byId(
							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::Field"
						);
						statusTxt = statusField.getInnerControls()[0];

						statusTxt.setVisible(true);
						switchExist.destroy(true);
					}
				});
			}

			sap.ui.getCore().byId(viewId + "--chartContainer").updateChartContainer();
		},

		checkInValidQuantity: function (quantityValue) {

			var decimalPart, fractionPart, numDecimals, numFraction;
			if (quantityValue > 0) {

				decimalPart = (quantityValue + "").split(".")[0];
				fractionPart = (quantityValue + "").split(".")[1];
				if (decimalPart) {
					numDecimals = decimalPart.length;
				}
				if (fractionPart) {
					numFraction = fractionPart.length;
				}

			}

			if (quantityValue === "") {
				quantityErrorFlag = true;
			} else if (quantityValue < 0) {
				quantityErrorFlag = true;
			} else if (numDecimals > 10) {
				quantityErrorFlag = true;
			} else if (numFraction > 3) {
				quantityErrorFlag = true;
			} else {
				quantityErrorFlag = false;
			}

			return quantityErrorFlag;

		},

		rebindTable: function (oTemplate, sKeyboardMode) {
			this.oTable.bindItems({
				path: "/results/",
				template: oTemplate
			}).setKeyboardMode(sKeyboardMode);
		},

		onLive: function (oEvent) {

			gDirty = true;

			var oInputControl = oEvent.getSource();
			var quantityValue = oEvent.getParameter("value");
			that.validateQuantityValue(oInputControl, quantityValue);
			if (!quantityErrorFlag) {
				var inpId = oEvent.getParameter("id");
				var arr = inpId.split('-');
				var len = arr.length;
				var rowIndex = arr[len - 1];
				var oSource = oEvent.getSource();
				var oModel = oSource.getModel();
				var oData = oModel.getData();
				var rowData = oData.results[rowIndex];

				var PlannedQuantity = oEvent.getParameter("value");
				var accVal = 0;

				if ((rowData.SalesVolumeQuantity === null || parseFloat(rowData.SalesVolumeQuantity) === 0) &&
					(PlannedQuantity === null || parseFloat(PlannedQuantity) === 0)) {
					rowData.DemandForecastAccuracyPercent = 100;

				} else if (rowData.SalesVolumeQuantity === null || parseFloat(rowData.SalesVolumeQuantity) === 0) {
					rowData.DemandForecastAccuracyPercent = 99999;

				} else if (parseFloat(rowData.SalesVolumeQuantity) > 0) {
					if (parseFloat(PlannedQuantity) >= 0) {
						accVal = ((parseFloat(PlannedQuantity) + parseFloat(rowData.WithdrawalQuantity)) / parseFloat(rowData.SalesVolumeQuantity)) *
							100;
						rowData.DemandForecastAccuracyPercent = accVal.toFixed();
					}
				} else {
					rowData.DemandForecastAccuracyPercent = 0;
				}

				rowData.PlannedQuantity = PlannedQuantity;
				oModel.refresh(true);
				//sap.ushell.Container.setDirtyFlag(true);
				that.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", true);
			}
		},

		validateQuantityValue: function (oInputControl, quantityValue) {

			var oBundle = this.getView().getModel("i18n").getResourceBundle();

			var decimalPart, fractionPart, numDecimals, numFraction;
			if (quantityValue > 0) {

				decimalPart = (quantityValue + "").split(".")[0];
				fractionPart = (quantityValue + "").split(".")[1];
				if (decimalPart) {
					numDecimals = decimalPart.length;
				}
				if (fractionPart) {
					numFraction = fractionPart.length;
				}
			}

			if (quantityValue === "") {

				oInputControl.setValueState(sap.ui.core.ValueState.Error);
				oInputControl.setValueStateText(oBundle.getText("ErrorMessageInvalidValueFormat"));

				quantityErrorFlag = true;

			} else if (quantityValue < 0) {

				oInputControl.setValueState(sap.ui.core.ValueState.Error);
				oInputControl.setValueStateText(oBundle.getText("ErrorMessageNegativeQuantity"));

				quantityErrorFlag = true;

			} else if (numDecimals > 10) {

				oInputControl.setValueState(sap.ui.core.ValueState.Error);
				oInputControl.setValueStateText(oBundle.getText("ErrorMessageDecimal"));

				quantityErrorFlag = true;

			} else if (numFraction > 3) {

				oInputControl.setValueState(sap.ui.core.ValueState.Error);
				oInputControl.setValueStateText(oBundle.getText("ErrorMessageFraction"));

				quantityErrorFlag = true;
			} else {

				oInputControl.setValueState(sap.ui.core.ValueState.None);

				quantityErrorFlag = false;
			}
		},

		attachContentChange: function (oEvent) {
			var oBundle = this.getView().getModel("i18n").getResourceBundle();

			if (oEvent.getParameter("selectedItemId").search("idVizFrame") !== -1) {
				var chartContainerTitle = oBundle.getText("chartTitle");
				oEvent.getSource().setTitle(chartContainerTitle);

				var oVizFrame = sap.ui.getCore().byId(oEvent.getParameters().selectedItemId); //(viewId + "--idVizFrame");
				var oDataChartJSONModel = oVizFrame.getModel();
				oDataChartJSONModel.setData(null);

				var chartService_to = "/to_PlndIndepRqmtCht?$skip=0&$top=100&$inlinecount=allpages";
				var sPath = oEvent.getSource().getBindingContext().getPath() + chartService_to;

				var oChartModel = this.getOwnerComponent().getModel("pirModel");
				oChartModel.read(sPath, {
					success: function (oData) {
						oDataChartJSONModel.setData(oData);
					},
					error: function (errorMessage) {

					}
				});

			} else {
				oEvent.getSource().setTitle("");
			}
		},

		onAfterRendering: function (oEvent) {
			that = this;
			viewId = this.getView().getId();
			sap.ui.getCore().byId(viewId + "--chartContainer")._oFullScreenButton.attachBrowserEvent("click", function (event) {
				if (sap.ui.getCore().byId(viewId + "--chartContainer")._oFullScreenButton.getProperty("pressed") === true) {
					sap.ui.getCore().byId(viewId + "--chartContainer").removeStyleClass("sapUiResponsiveContentPadding");
				} else {
					sap.ui.getCore().byId(viewId + "--chartContainer").addStyleClass("sapUiResponsiveContentPadding");
				}
			});
		}
	});
});