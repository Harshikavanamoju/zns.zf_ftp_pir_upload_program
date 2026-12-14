/*
 * Copyright (C) 2009-2024 SAP SE or an SAP affiliate company. All rights reserved.
 */
sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/table/Table",
	"sap/ui/core/Fragment",
	'sap/ui/model/Filter',
	'sap/m/MessageToast',
	'sap/ui/core/util/Export',
	'sap/ui/core/util/ExportTypeCSV',
	'sap/ui/export/Spreadsheet',
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/BindingMode",
	"sap/ui/core/message/Message"

], function (Controller, Table, Fragment, Filter, MessageToast, Export, ExportTypeCSV, Spreadsheet, JSONModel,
	BindingMode, Message) {
	"use strict";

	var sAppIdMD;
	var quantityErrorFlag = false;
	var that;
	var editMode;
	var intExec = false;

	// var count;
	var bComplete;
	var bExceed;
	var bSuccess;

	var sim;
	var materialRowData = [];
	var materialExcelRowData = [];
	var materialForecastData = [];
	var idGridTable;
	// var resized = false;

	return Controller.extend("zns.zf_ftp.pir_upload_program.ext.controller.materialDetail", {

		onInit: function () {

			that = this;
			editMode = false;

			var oView = this.getView();

			var i18nModel = new sap.ui.model.resource.ResourceModel({
				bundleName: "zns.zf_ftp.pir_upload_program.i18n.i18n"
			});
			this.getView().setModel(i18nModel, "i18n");

			var oMessageManager;

			oMessageManager = sap.ui.getCore().getMessageManager();
			oView.setModel(oMessageManager.getMessageModel(), "message");

			that.oLoad = new sap.m.BusyDialog({});

			var backBtn = sap.ui.getCore().byId("backBtn");

			var oAppCtx = sap.ui.getCore().AppContext;
			if (oAppCtx) {
				if (!oAppCtx.attached) {

					oAppCtx.attached = true;

					if (backBtn) {
						backBtn.attachBrowserEvent("click", function (event) {
							that.onBackButtonPressed();
						});
					}
				}
			}

			var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
			oRouter.getRoute("PlannedIndepRqmt/to_PlnIndepRqmtObject").attachMatched(this._onRouteMatched, this);

			this.onNavtoDetailPressed();

			sap.ui.Device.resize.attachHandler(this._resize);
		},

		_resize: function (oEvent) {
			var oTable = sap.ui.getCore().byId(idGridTable);
			var visibleRowCount;
			var iWinHeight = $(window).height();
			var rowCount = Math.floor(iWinHeight / 100);
			visibleRowCount = (rowCount * 2) + 1;
			
			if(typeof oTable.setVisibleRowCount === "function"){
				oTable.setVisibleRowCount(visibleRowCount);
			}
			
			
		},

		_onRouteMatched: function (oEvent) {
			this.onNavtoDetailPressed();
		},

		onBackButtonPressed: function (oEvent) {
			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var warningMessage;
			var actionButtontext = oBundle.getText("ActionButtonBackUnSaveData");
			var oAppCtx = sap.ui.getCore().AppContext;
			oAppCtx.attached = true;
			oAppCtx.back = true;
			if (that.saveHeaderData.length > 0 || sap.ushell.Container.getDirtyFlag() === true) {
				if (that.saveHeaderData.length === 1) {
					warningMessage = oBundle.getText("UnSavedDataMessageBackOneChange");
				} else {
					warningMessage = oBundle.getText("UnSavedDataMessageBack");
				}
				sap.m.MessageBox.warning(
					warningMessage, {
						actions: [actionButtontext, sap.m.MessageBox.Action.CANCEL],
						onClose: function (sAction) {
							if (sAction !== "CANCEL") {
								sap.ui.getCore().byId("backBtn").setEnabled(true);
								sap.ushell.Container.setDirtyFlag(false);
								window.history.go(-1);
								that.saveHeaderData = [];

								if (sap.ui.getCore().byId("periodsInput")) {
									sap.ui.getCore().byId("periodsInput").destroyTokens();
								}
							}
						}
					}
				);
				event.stopPropagation();
			} else if (oAppCtx.UploadFlag) {
				if (that.errMaterials) {
					var uploadUnSavedMaterialMessage = oBundle.getText("uploadUnSavedMaterialMessage");
					sap.m.MessageBox.warning(
						uploadUnSavedMaterialMessage, {
							actions: [sap.m.MessageBox.Action.OK, sap.m.MessageBox.Action.CANCEL],
							onClose: function (sAction) {
								if (sAction !== "CANCEL") {
									sap.ui.getCore().byId("backBtn").setEnabled(true);
									sap.ushell.Container.setDirtyFlag(false);
									window.history.go(-1);
									that.saveHeaderData = [];

									if (sap.ui.getCore().byId("periodsInput")) {
										sap.ui.getCore().byId("periodsInput").destroyTokens();
									}
								}
							}
						}
					);
					event.stopPropagation();
				}
			}
		},

		onNavtoDetailPressed: function () {
			var oAppCtx = sap.ui.getCore().AppContext;
			var count;

			if (this.getView().byId("detailTable_panel").getContent().length > 1) {
				this.getView().byId("detailTable_panel").removeContent(1);
			}

			var materialDetailPageId = this.getView().byId("detailTable_panel");
			materialDetailPageId.setVisible(true);

			this.getView().byId("startDate").setValueState(sap.ui.core.ValueState.None);

			var selectStartDate = this.getView().byId("startDate");
			var currentDate = new Date();

			var plantStartYear = currentDate.getFullYear();
			var plantStartMonth = currentDate.getMonth() + 1;
			var plantStartDay = currentDate.getDate();

			var plantStartDate = plantStartYear + "-" + plantStartMonth + "-" + plantStartDay;

			selectStartDate.setValue(plantStartDate);

			if (!oAppCtx) {
				materialDetailPageId.setVisible(false);
				window.history.go(-1);
				return;
			}
			oAppCtx.AppId = this.getView().getId();

			this.saveHeaderData = [];
			this.errMaterials = 0;

			that.arrSuccessMaterial = [];

			that.arrDuplicates = [];
			that.invalidAOR = [];
			that.arrBackEndErrorProduct = [];

			sap.ui.getCore().getMessageManager().removeAllMessages();

			var oBundle = this.getView().getModel("i18n").getResourceBundle();

			var contextData;

			if (oAppCtx.arrRemoveItems) {
				var arrRemoveItems = oAppCtx.arrRemoveItems;
				if (arrRemoveItems.length > 0) {
					var sMatTableId =
						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--responsiveTable";
					var oMatTable = sap.ui.getCore().byId(sMatTableId);
					for (count = 0; count < arrRemoveItems.length; count++) {
						var oItem = arrRemoveItems[count];
						oMatTable.addItem(oItem);
					}
					oMatTable.setGrowingThreshold(50);

					var label =
						"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ListReport.view.ListReport::PlannedIndepRqmt--listReport-header";
					var oLabel = sap.ui.getCore().byId(label);
					oLabel.setText("Materials(" + oMatTable.getItems().length + ")");
				}

				arrRemoveItems = [];
				oAppCtx.arrRemoveItems = [];
			}

			if (oAppCtx.UploadFlag) {
				contextData = oAppCtx.detailData.materialDetailRowData;
			} else {
				if (oAppCtx.PIRData) {
					contextData = oAppCtx.PIRData.aContexts;
				}
			}

			var numberOfMaterials = contextData.length;

			var materialDetailTableTitleId = this.getView().byId("materialDetailTitle");
			var tableTitleText = oBundle.getText("MaterialDetailTableTitle");
			var materialDetailTableTitle = tableTitleText + " (" + numberOfMaterials + ")";
			materialDetailTableTitleId.setText(materialDetailTableTitle);

			var visibleRowCount;
			var iWinHeight = $(window).height();
			var rowCount = Math.floor(iWinHeight / 100);
			if (rowCount >= 1) {
				visibleRowCount = (rowCount * 2) + 1;
			} else {
				visibleRowCount = 2;
			}

			this.detailTable = new Table({
				editable: false,
				selectionMode: sap.ui.table.SelectionMode.None,
				visibleRowCountMode: "Fixed", //Auto",
				visibleRowCount: visibleRowCount,
				enableColumnFreeze: true,
				minAutoRowCount: visibleRowCount
			});

			this.detailTable.setFixedColumnCount(5);

			that.detailTable = this.detailTable;

			idGridTable = this.detailTable.getId();

			this.detailTable.addDelegate({
				onAfterRendering: function (evt) {
					var oSrc = evt.srcControl;
					var oAppContext = sap.ui.getCore().AppContext;
					var viewId = oAppCtx.AppId;

					var viewHeight = $("#" + viewId).height();
					var tabletoolbarHeight = $("#" + viewId + "--tabToolbar").height();
					if (oSrc.getAggregation("rows") !== null) {
						if (oSrc.getRows().length !== 0) {
							var rowHeight = $("#" + oSrc.getRows()[0].getId())[0].clientHeight;
							var tableHeaderHeight = rowHeight * 1.5;
							var heightForTable = viewHeight - tabletoolbarHeight;
							var visibleTabRowCount = Math.floor((heightForTable - tableHeaderHeight) / rowHeight);
							if (visibleTabRowCount < 1) {
								oSrc.setVisibleRowCount(1);
							} else {
								oSrc.setVisibleRowCount(visibleTabRowCount);
							}

							oAppContext.tableVisibleRowCount = visibleTabRowCount - 2;
						}
					}
				}
			});

			var downloadButton = this.getView().byId("idDownlaod");
			var plantStartDateSelection = this.getView().byId("startDate");

			if (oAppCtx.UploadFlag) {
				this.displayTableData();
				downloadButton.setEnabled(false);
				plantStartDateSelection.setVisible(false);

				this.onChange();

			} else if (oAppCtx.CreateFlag) {
				sap.ushell.Container.setDirtyFlag(false);
				this.prepareFilterforCreatePIRData();
				plantStartDateSelection.setVisible(true);
				downloadButton.setEnabled(false);
			} else {
				sap.ushell.Container.setDirtyFlag(false);
				this.prepareDataforTable();
				plantStartDateSelection.setVisible(true);
				downloadButton.setEnabled(true);
			}
		},

		getNumberOfPeriods: function (periodType) {
			var plantStartDate = this.getView().byId("startDate").getValue();
			var arrDate = plantStartDate.split("-");
			if (arrDate[1].length === 1) {
				arrDate[1] = "0" + arrDate[1];
			}

			if (arrDate[2].length === 1) {
				arrDate[2] = "0" + arrDate[2];
			}

			var iePlantStartDate = arrDate[0] + "-" + arrDate[1] + "-" + arrDate[2];

			plantStartDate = new Date(iePlantStartDate);

			var plantStartYear = plantStartDate.getFullYear();
			var plantStartMonth = plantStartDate.getMonth();
			var plantStartDay = plantStartDate.getDate();

			var plantEndDate = new Date(plantStartYear + 1, plantStartMonth, plantStartDay);

			var plantEndYear = plantEndDate.getFullYear();
			var plantEndMonth = plantEndDate.getMonth();

			if (plantStartMonth === 0) {
				plantStartMonth++;
				plantEndMonth++;
			}

			var numberOfPeriods;

			if (periodType === "M") {
				numberOfPeriods = (plantEndYear - plantStartYear) * 12 + (plantEndMonth - plantStartMonth);
			} else {
				numberOfPeriods = Math.round((plantEndDate - plantStartDate) / 604800000);
			}

			return numberOfPeriods;

		},

		onChangePlanStartDate: function (oEvent) {
			var oAppCtx = sap.ui.getCore().AppContext;
			var oDP = oEvent.getSource();
			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var bValid = oEvent.getParameter("valid");
			if (bValid) {
				oDP.setValueState(sap.ui.core.ValueState.None);
				oAppCtx.invalidDate = false;
				if (oAppCtx.CreateFlag) {
					this.prepareFilterforCreatePIRData();
				} else {
					this.prepareDataforTable();
				}
			} else {
				oAppCtx.invalidDate = true;
				oDP.setValueState(sap.ui.core.ValueState.Error);
				oDP.setValueStateText(oBundle.getText("ErrorMessageInvalidDate"));
			}
		},

		prepareDataforTable: function () {

			materialRowData = [];

			var oAppCtx = sap.ui.getCore().AppContext;
			var aContexts, sAppId, periodType;

			if (oAppCtx.PIRData) {

				aContexts = oAppCtx.PIRData.aContexts;
				sAppId = oAppCtx.PIRData.sAppId;
				periodType = oAppCtx.PIRData.periodType;
			}

			var numberOfPeriods = this.getNumberOfPeriods(periodType);

			var materialCount = aContexts.length;
			var materialTotalCount = materialCount;
			var threashold = 25;

			for (var l = 0; l < materialCount; l = l + threashold) {

				var materialData = [];

				var n = l + threashold;

				for (var t = l; t < n; t++) {

					if (aContexts[t]) {

						materialData.push(aContexts[t]);
					}
				}
				this.getPIRData(materialData, sAppId, periodType, numberOfPeriods, materialTotalCount);
			}
		},

		getPIRData: function (materialData, sAppId, periodType, numberOfPeriods, materialTotalCount) {

			if (materialData.length > 0) {
				var jsonModel = new sap.ui.model.json.JSONModel(materialData);
				sap.ui.getCore().setModel(jsonModel);

				var materialCount = jsonModel.getData().length;
				var materialIdFilter = [];
				for (var matnr = 0; matnr < materialCount; matnr++) {

					var path = jsonModel.getData()[matnr].sPath;

					var res = path.split("'");

					var materialNumber = decodeURIComponent(decodeURIComponent(res[1]));

					var plant = decodeURIComponent(res[3]);
					var mrpArea = decodeURIComponent(res[5]); //change
					var ReqType = decodeURIComponent(res[7]);
					var version = decodeURIComponent(res[9]);
					var reqPlan = decodeURIComponent(res[11]);
					var reqSegment = decodeURIComponent(res[13]);

					var oProductFilter = new sap.ui.model.Filter("Product", sap.ui.model.FilterOperator.EQ, materialNumber);
					var oPlantFilter = new sap.ui.model.Filter("Plant", sap.ui.model.FilterOperator.EQ, plant);
					var oMRPFilter = new sap.ui.model.Filter("MRPArea", sap.ui.model.FilterOperator.EQ, mrpArea);
					var oReqTypeFilter = new sap.ui.model.Filter("PlndIndepRqmtType", sap.ui.model.FilterOperator.EQ, ReqType);
					var oVersionFilter = new sap.ui.model.Filter("PlndIndepRqmtVersion", sap.ui.model.FilterOperator.EQ, version);
					var oReqPlanFilter = new sap.ui.model.Filter("RequirementPlan", sap.ui.model.FilterOperator.EQ, reqPlan);
					var oReqSegmentFilter = new sap.ui.model.Filter("RequirementSegment", sap.ui.model.FilterOperator.EQ, reqSegment);

					var oDataFilter = new sap.ui.model.Filter({
						filters: [oProductFilter, oPlantFilter, oMRPFilter, oReqTypeFilter, oVersionFilter, oReqPlanFilter, oReqSegmentFilter],
						and: true
					});
					materialIdFilter.push(oDataFilter);

				}

				var allPlannedIndepRqmtItemFilter = [];

				var oMaterialFilter = new sap.ui.model.Filter(materialIdFilter, false);
				allPlannedIndepRqmtItemFilter.push(oMaterialFilter);

				var plantStartDate = this.getView().byId("startDate").getValue();

				var arrDate = plantStartDate.split("-");
				if (arrDate[1].length === 1) {
					arrDate[1] = "0" + arrDate[1];
				}

				if (arrDate[2].length === 1) {
					arrDate[2] = "0" + arrDate[2];
				}

				plantStartDate = arrDate[0] + "-" + arrDate[1] + "-" + arrDate[2];

				plantStartDate = new Date(plantStartDate);

				var periodStartDate, periodStartDay;

				if (periodType === "M") {
					periodStartDay = 1;
				} else {
					periodStartDay = plantStartDate.getDate() - plantStartDate.getDay() + (plantStartDate.getDay() === 0 ? -6 : 1);
				}

				periodStartDate = new Date(Date.UTC(plantStartDate.getFullYear(), plantStartDate.getMonth(), periodStartDay, 4, 0, 0, 0)).toUTCString();
				
				var sTimeZoneOffset = plantStartDate.getTimezoneOffset();
                
                if (sTimeZoneOffset >= 0) {
                    periodStartDate = new Date(plantStartDate.getFullYear(), plantStartDate.getMonth(), periodStartDay).setHours( 0,0,0,0 );
                } else {
                    periodStartDate = new Date(plantStartDate.getFullYear(), plantStartDate.getMonth(), periodStartDay + 1).setHours( 0,0,0,0 );
                }

				var nullValue = null;

				var startDateFilter = [];

				var oPeriodNullFilter = new sap.ui.model.Filter("PlndIndepRqmtPeriodStartDate", sap.ui.model.FilterOperator.EQ,
					nullValue);

				var oPeriodStartDateFilter = new sap.ui.model.Filter("PlndIndepRqmtPeriodStartDate", sap.ui.model.FilterOperator.GE,
					periodStartDate);

				var oDateFilter = new sap.ui.model.Filter({
					filters: [oPeriodNullFilter, oPeriodStartDateFilter],
					and: false
				});

				startDateFilter.push(oDateFilter);

				var oStartDateFilter = new sap.ui.model.Filter(startDateFilter, false);
				allPlannedIndepRqmtItemFilter.push(oStartDateFilter);

				var oPeriodFilter = new sap.ui.model.Filter("PeriodType", sap.ui.model.FilterOperator.EQ, periodType);
				allPlannedIndepRqmtItemFilter.push(oPeriodFilter);

				var allFilters = new sap.ui.model.Filter(allPlannedIndepRqmtItemFilter, true);

				this.transposeData(allFilters, materialCount, numberOfPeriods, materialTotalCount, sAppId, allPlannedIndepRqmtItemFilter);

			}
		},

		startOfWeek: function (date) {
			var diff = date.getDate() - date.getDay() + (date.getDay() === 0 ? -6 : 1);

			return new Date(date.setDate(diff));

		},

		prepareFilterforCreatePIRData: function () {

			materialRowData = [];

			var oAppCtx = sap.ui.getCore().AppContext;
			var aContexts, sAppId, periodType, version, reqType, reqPlan, reqSegment;

			if (oAppCtx.PIRData) {

				aContexts = oAppCtx.PIRData.aContexts;
				sAppId = oAppCtx.PIRData.sAppId;
				periodType = oAppCtx.PIRData.periodType;
				version = oAppCtx.PIRData.version;
				reqType = oAppCtx.PIRData.reqType;
				reqPlan = decodeURIComponent(oAppCtx.PIRData.reqPlan);
				reqSegment = oAppCtx.PIRData.reqSeg;
			}

			var numberOfPeriods = this.getNumberOfPeriods(periodType);

			var jsonModel = new sap.ui.model.json.JSONModel(aContexts);
			sap.ui.getCore().setModel(jsonModel);

			var materialIdFilter = [];

			var path = jsonModel.getData()[0].sPath;

			var res = path.split("'");

			var materialNumber = decodeURIComponent(decodeURIComponent(res[1]));

			var plant = decodeURIComponent(res[3]);
			var mrpArea = decodeURIComponent(res[5]); //change

			var oProductFilter = new sap.ui.model.Filter("Product", sap.ui.model.FilterOperator.EQ, materialNumber);
			var oPlantFilter = new sap.ui.model.Filter("Plant", sap.ui.model.FilterOperator.EQ, plant);
			var oMRPFilter = new sap.ui.model.Filter("MRPArea", sap.ui.model.FilterOperator.EQ, mrpArea);
			var oReqTypeFilter = new sap.ui.model.Filter("PlndIndepRqmtType", sap.ui.model.FilterOperator.EQ, reqType);
			var oVersionFilter = new sap.ui.model.Filter("PlndIndepRqmtVersion", sap.ui.model.FilterOperator.EQ, version);
			var oReqPlanFilter = new sap.ui.model.Filter("RequirementPlan", sap.ui.model.FilterOperator.EQ, reqPlan);
			var oReqSegmentFilter = new sap.ui.model.Filter("RequirementSegment", sap.ui.model.FilterOperator.EQ, reqSegment);

			var oDataFilter = new sap.ui.model.Filter({
				filters: [oProductFilter, oPlantFilter, oMRPFilter, oReqTypeFilter, oVersionFilter, oReqPlanFilter, oReqSegmentFilter],
				and: true
			});

			materialIdFilter.push(oDataFilter);

			var allPlannedIndepRqmtItemFilter = [];

			var oMaterialFilter = new sap.ui.model.Filter(materialIdFilter, false);
			allPlannedIndepRqmtItemFilter.push(oMaterialFilter);

			var plantStartDate = this.getView().byId("startDate").getValue();
			plantStartDate = new Date(plantStartDate);

			var periodStartDate, periodStartDay;

			if (periodType === "M") {
				periodStartDay = 1;
			} else {
				periodStartDay = plantStartDate.getDate() - plantStartDate.getDay() + (plantStartDate.getDay() === 0 ? -6 : 1);
			}

			periodStartDate = new Date(plantStartDate.getFullYear(), plantStartDate.getMonth(), periodStartDay + 1);

			var nullValue = null;

			var startDateFilter = [];

			var oPeriodNullFilter = new sap.ui.model.Filter("PlndIndepRqmtPeriodStartDate", sap.ui.model.FilterOperator.EQ,
				nullValue);

			var oPeriodStartDateFilter = new sap.ui.model.Filter("PlndIndepRqmtPeriodStartDate", sap.ui.model.FilterOperator.GE,
				periodStartDate);

			var oDateFilter = new sap.ui.model.Filter({
				filters: [oPeriodNullFilter, oPeriodStartDateFilter],
				and: false
			});

			startDateFilter.push(oDateFilter);

			var oStartDateFilter = new sap.ui.model.Filter(startDateFilter, false);
			allPlannedIndepRqmtItemFilter.push(oStartDateFilter);

			var oPeriodFilter = new sap.ui.model.Filter("PeriodType", sap.ui.model.FilterOperator.EQ, periodType);
			allPlannedIndepRqmtItemFilter.push(oPeriodFilter);

			var allFilters = new sap.ui.model.Filter(allPlannedIndepRqmtItemFilter, true);

			var materialCount = aContexts.length;
			var materialTotalCount = aContexts.length;

			this.transposeData(allFilters, materialCount, numberOfPeriods, materialTotalCount, sAppId, allPlannedIndepRqmtItemFilter);

		},

		transposeData: function (allFilters, materialCount, numberOfPeriods, materialTotalCount, sAppId, allPlannedIndepRqmtItemFilter) {

			var oModel = this.getOwnerComponent().getModel("pirModel");
			var oObjectPage = sap.ui.getCore().getElementById("zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--objectPage");
			if(oObjectPage){
				oObjectPage.setBusy(true);
			}

			oModel.read("/PlannedIndepRqmtItem?$orderby=Product,Plant,PlndIndepRqmtPeriod asc", {
				filters: [
					allFilters
				],
				success: function (oData) {
					sap.ui.getCore().getElementById("zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--objectPage").setBusy(false);
					var oResults = oData.results;
					materialCount = parseInt(materialCount);

					var totalPeriods = numberOfPeriods * materialCount;

					for (var l = 0; l < totalPeriods; l = l + numberOfPeriods) {

						var materialPeriod = {};

						var n = l + numberOfPeriods;

						if (oResults[l]) {

							materialPeriod["MaterialID"] = oResults[l].Product + "\n" + " (" + oResults[l].Plant + " / " + decodeURIComponent(oResults[l]
									.MRPArea) + " / " +
								oResults[l].PlndIndepRqmtVersion + " / " +
								oResults[l].PlndIndepRqmtType + ")";

							if (sap.ui.getCore().AppContext.CreateFlag === true) {
								if (sap.ui.getCore().AppContext.PIRData.verAct === true) {
									materialPeriod["VersionActive"] = true;
								} else {
									materialPeriod["VersionActive"] = false;
								}
							} else {
								if (oResults[l].PlndIndepRqmtIsActive === 'X') {
									materialPeriod["VersionActive"] = true;
								} else {
									materialPeriod["VersionActive"] = false;
								}
							}

							materialPeriod["UoM"] = oResults[l].UnitOfMeasure;

							materialPeriod["ReqPlan"] = decodeURIComponent(oResults[l].RequirementPlan);

							materialPeriod["ReqSeg"] = oResults[l].RequirementSegment;

							for (var t = l; t < n; t++) {
								if (oResults[t] !== undefined) {
									materialPeriod[oResults[t].PlndIndepRqmtPeriod] = oResults[t].PlannedQuantity;
								}
							}
						}
						materialRowData.push(materialPeriod);
					}

					var matCount = materialRowData.length;

					if (materialTotalCount === matCount) {

						var materialColumnData = [];

						var periodList = [];

						var periodListModel; /**/

						var materialHeader = {};
						materialHeader["header"] = "MaterialID";
						materialHeader["Edit"] = false;
						materialColumnData.push(materialHeader);

						var matActive = {};
						matActive["header"] = "VersionActive";
						matActive["Edit"] = true;
						materialColumnData.push(matActive);

						var reqPlanHeader = {};
						reqPlanHeader["header"] = "ReqPlan";
						reqPlanHeader["Edit"] = false;
						materialColumnData.push(
							reqPlanHeader);

						var reqSegHeader = {};
						reqSegHeader["header"] = "ReqSeg";
						reqSegHeader["Edit"] = false;
						materialColumnData.push(
							reqSegHeader);

						var unitMeasureHeader = {};
						unitMeasureHeader["header"] = "UoM";
						unitMeasureHeader["Edit"] = false;
						materialColumnData.push(
							unitMeasureHeader);

						for (var d = 0; d < numberOfPeriods; d++) {
							var materialMonthColum = {};
							if (oResults[d]) {
								materialMonthColum["header"] = oResults[d].PlndIndepRqmtPeriod;
							} else {
								materialMonthColum["header"] = "";
							}
							materialMonthColum["Edit"] = true;
							materialColumnData.push(materialMonthColum);
						}

						for (var m = 0; m < numberOfPeriods; m++) {
							if (oResults[m]) {
								periodList.push({
									"PeriodText": oResults[m].PlndIndepRqmtPeriod,
									"PeriodKey": oResults[m].PlndIndepRqmtPeriod
								});
							}
						}

						periodListModel = new sap.ui.model.json.JSONModel(periodList);

						var oAppCtx = sap.ui.getCore().AppContext;
						if (!oAppCtx) {
							sap.ui.getCore().AppContext = new Object();
							oAppCtx = sap.ui.getCore().AppContext;
						}

						oAppCtx.detailData = {
							materialDetailRowData: materialRowData,
							materialDetailColumnData: materialColumnData,
							materialDetailPeriodList: periodListModel,
							sAppId: sAppId,
							allPlannedIndepRqmtItemFilter: allPlannedIndepRqmtItemFilter,
							materialCount: materialCount,
							numberOfPeriods: numberOfPeriods
						};

						that.displayTableData();
					}
				},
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

		displayTableData: function () {

			that = this;
			var i;
			var oAppCtx = sap.ui.getCore().AppContext;
			var rowData, columnData;

			if (oAppCtx.detailData) {
				rowData = oAppCtx.detailData.materialDetailRowData;
				columnData = oAppCtx.detailData.materialDetailColumnData;
				sAppIdMD = oAppCtx.detailData.sAppId;
			}

			if (!oAppCtx.UploadFlag) {

				rowData.sort(function (a, b) {
					return (a.MaterialID > b.MaterialID) ? 1 : ((b.MaterialID > a.MaterialID) ? -1 : 0);
				});

			}

			var arrMaterialID = [];
			for (var l = 0; l < rowData.length; l++) {
				var materialKeyValues = rowData[l].MaterialID + "/" + rowData[l].ReqPlan + "/" +
					rowData[l].ReqSeg;
				arrMaterialID.push(materialKeyValues);
			}
			var sorted_arr = arrMaterialID.slice().sort();
			var arrDuplicates = [];
			var x,y;

			for (i = 0; i < sorted_arr.length - 1; i++) {

				if (sorted_arr[i + 1]) {
					x = sorted_arr[i + 1].replace(/\s/g, '');
				}
				if (sorted_arr[i]) {
					y = sorted_arr[i].replace(/\s/g, '');
				}

				if (x === y) {
					var matNo = sorted_arr[i];

					arrDuplicates.push(matNo);
				}
			}
			if (arrDuplicates.length > 0) {
				/*global Set*/
				/*eslint no-undef: "error"*/ 
				that.arrDuplicates = Array.from(new Set(arrDuplicates));
			}
			var pageLoaded = true;

			if (!oAppCtx) {
				sap.ui.getCore().AppContext = new Object();
				oAppCtx = sap.ui.getCore().AppContext;
			}

			oAppCtx.ObjectPageData = {
				isPageLoaded: pageLoaded
			};

			this.detailTable.attachFirstVisibleRowChanged(function (evt) {
				var oTable = evt.getSource();
				var oRows = oTable.getRows();
				oTable.rerender();
				for (i = 0; i < oRows.length; i++) {
					var oCells = oRows[i].getCells();
					for (var k = 5; k < oCells.length; k++) {
						that.validateQuantityValue(oCells[k], oCells[k].getValue());
					}
				}
			});

			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setData({
				columns: columnData,
				rows: rowData
			});

			this.detailTable.setModel(oModel);

			var viewModel = new sap.ui.model.json.JSONModel();

			this.getView().setModel(viewModel);

			this.detailTable.bindColumns("/columns", function (sId, oContext) {

				var columnName = oContext.getObject().header;
				var Editable = oContext.getObject().Edit;

				//Creating Duplicate of UploadFlag and using it in Live Changed
				that.UploadFlagTemp = oAppCtx.UploadFlag;

				var templateValues = that.createTableColumnTemplate(columnName, Editable, "/rows");

				var columnHeader = templateValues[0];
				var template = templateValues[1];
				var width = templateValues[2];
				var tooltip = templateValues[3];
				var columnHeaderAlign = templateValues[4];

				return new sap.ui.table.Column({
					label: columnHeader,
					template: template,
					width: width,
					tooltip: tooltip,
					hAlign: columnHeaderAlign
				});
			});
		
			this.detailTable.bindRows("/rows", function (sId, oContext) {
				var columnName = oContext.getObject().header;
				var Editable = oContext.getObject().Edit;
			});
			if (oAppCtx.CreateFlag === true) {
				sap.ushell.Container.setDirtyFlag(true);
				rowData = oAppCtx.detailData.materialDetailRowData[0];
				var columnHeader = oAppCtx.detailData.materialDetailColumnData;
				var materialNumber = oAppCtx.detailData.materialDetailRowData[0].MaterialID;
				var statusChange = oAppCtx.detailData.materialDetailRowData[0].VersionActive;
				var reqPlan = oAppCtx.detailData.materialDetailRowData[0].ReqPlan;
				var reqSeg = oAppCtx.detailData.materialDetailRowData[0].ReqSeg;
				that.storeHeaderEditedData(rowData, materialNumber, statusChange, reqPlan, reqSeg, columnHeader);
			}

			this.getView().byId("detailTable_panel").insertContent(this.detailTable, 1);

		},

		createTableColumnTemplate: function (columnName, Editable, rows) {

			// var that = this;
			var oBundle = this.getView().getModel("i18n").getResourceBundle();

			var columnHeader, width, template, tooltip, hAlign;

			if (columnName === "MaterialID") {
				columnHeader = oBundle.getText("MaterialDetailTableMaterialColumnHeader");
				width = "20rem";
				tooltip = oBundle.getText("MaterialDetailTableMaterialColumnToolTip");
				hAlign = "Left";
				template = new sap.m.Text({
					text: {
						path: columnName
					},
					wrapping: false,
					autoResizable: true,
					editable: Editable,
					textAlign: sap.ui.core.TextAlign.Left
				});
			} else if (columnName === "VersionActive") {
				columnHeader = oBundle.getText("VersionActive");
				width = "7rem";
				tooltip = oBundle.getText("VersionActive");

				template = new sap.m.Switch({
					customTextOn: oBundle.getText("Yes"),
					customTextOff: oBundle.getText("No"),
					tooltip: oBundle.getText("VersionActive"),
					state: {
						path: columnName
					},
					editable: Editable,
					change: function (oEvent) {
						var oAppCtx = sap.ui.getCore().AppContext;
						oAppCtx.changed = true;

						var saveId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--SaveDataBtn";
						var oSaveBut = sap.ui.getCore().byId(saveId);

						var errorMessageButtonId =
							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--ErrorMessageButton";
						var errorMessageButton = sap.ui.getCore().byId(errorMessageButtonId);

						if (!editMode) {
							if (errorMessageButton) {
								errorMessageButton.attachBrowserEvent("mouseenter", function (oEvt) {
									if (!intExec) {
										errorMessageButton.firePress();
										errorMessageButton.firePress();
									}
								});
								errorMessageButton.attachBrowserEvent("mouseleave", function (oEvt) {
									if (!intExec) {
										errorMessageButton.detachBrowserEvent("mouseenter");
										intExec = true;
									}
								});
							}
							if (oSaveBut) {
								oSaveBut.attachBrowserEvent("click", function (event) {
									that.onPressSave();
									event.stopPropagation();

								});
							}
							editMode = true;
						}

						sap.ushell.Container.setDirtyFlag(true);
						var rowindex = oEvent.getSource().getParent().getIndex();
						var materialNumber = that.detailTable.getModel().getData().rows[rowindex].MaterialID;
						var reqPlan = that.detailTable.getModel().getData().rows[rowindex].ReqPlan;
						var reqSeg = that.detailTable.getModel().getData().rows[rowindex].ReqSeg;
						var rowData = that.detailTable.getModel().getData().rows[rowindex];
						var statusChange = that.detailTable.getModel().getData().rows[rowindex].VersionActive;

						that.storeHeaderEditedData(rowData, materialNumber, statusChange, reqPlan, reqSeg, columnHeader);
					}

				});

			} else if (columnName === "ReqPlan") {
				columnHeader = oBundle.getText("MaterialDetailTableColumnHeaderRequirementPlan");
				width = "4.5rem";
				tooltip = oBundle.getText("MaterialDetailTableColumnToolTipRequirementPlan");
				hAlign = "Left";
				template = new sap.m.Text({
					text: {
						path: columnName
					},
					wrapping: false,
					autoResizable: true,
					editable: Editable,
					textAlign: sap.ui.core.TextAlign.Left
				});

			} else
			if (columnName === "ReqPlan") {
				columnHeader = oBundle.getText("MaterialDetailTableColumnHeaderRequirementPlan");
				width = "4.5rem";
				tooltip = oBundle.getText("MaterialDetailTableColumnToolTipRequirementPlan");
				hAlign = "Left";
				template = new sap.m.Text({
					text: {
						path: columnName
					},
					wrapping: false,
					autoResizable: true,
					editable: Editable,
					textAlign: sap.ui.core.TextAlign.Left
				});

			} else if (columnName === "ReqSeg") {
				columnHeader = oBundle.getText("MaterialDetailTableColumnHeaderRequirementSegment");
				width = "4.3rem";
				tooltip = oBundle.getText("MaterialDetailTableColumnToolTipRequirementSegment");
				hAlign = "Left";
				template = new sap.m.Text({
					text: {
						path: columnName
					},
					wrapping: false,
					autoResizable: true,
					editable: Editable,
					textAlign: sap.ui.core.TextAlign.Left
				});

			} else if (columnName === "UoM") {
				columnHeader = oBundle.getText("MaterialDetailTableColumnHeaderUnitOfMeasure");
				width = "3.8rem";
				tooltip = oBundle.getText("MaterialDetailTableColumnToolTipUnitOfMeasure");
				hAlign = "Left";
				template = new sap.m.Text({
					text: {
						path: columnName
					},
					wrapping: false,
					autoResizable: true,
					editable: Editable,
					textAlign: sap.ui.core.TextAlign.Left
				});

			} else {
				columnHeader = columnName;
				width = "6rem";
				var columnHeaderTexts = columnHeader.split(".");
				var period = columnHeaderTexts[0].slice(1);
				var year = columnHeaderTexts[1];

				if (columnHeader.startsWith("W")) {

					var periodNameWeek = oBundle.getText("ToolTipPeriodWeekName");

					tooltip = periodNameWeek + " " + period + " " + year;

				} else {
					var monthJan = oBundle.getText("ToolTipMonthNameJan");
					var monthFeb = oBundle.getText("ToolTipMonthNameFeb");
					var monthMar = oBundle.getText("ToolTipMonthNameMar");
					var monthApr = oBundle.getText("ToolTipMonthNameApr");
					var monthMay = oBundle.getText("ToolTipMonthNameMay");
					var monthJun = oBundle.getText("ToolTipMonthNameJun");
					var monthJul = oBundle.getText("ToolTipMonthNameJul");
					var monthAug = oBundle.getText("ToolTipMonthNameAug");
					var monthSep = oBundle.getText("ToolTipMonthNameSep");
					var monthOct = oBundle.getText("ToolTipMonthNameOct");
					var monthNov = oBundle.getText("ToolTipMonthNameNov");
					var monthDec = oBundle.getText("ToolTipMonthNameDec");

					var monthNames = [monthJan, monthFeb, monthMar, monthApr, monthMay, monthJun,
						monthJul, monthAug, monthSep, monthOct, monthNov, monthDec
					];

					period = (period < 10) ? period.slice(1) : period;

					var monthName = monthNames[period - 1];
					tooltip = monthName + " " + year;
				}

				hAlign = "Right";

				template = new sap.m.Input({
					value: {
						path: columnName
					},
					editable: Editable,
					textAlign: sap.ui.core.TextAlign.Right,
					type: sap.m.InputType.Number,
					liveChange: function (oEvent) {
						var oAppCtx = sap.ui.getCore().AppContext;
						oAppCtx.changed = true;

						//Using Duplicate of UploadFlag 
						oAppCtx.UploadFlag = that.UploadFlagTemp;

						var saveId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--SaveDataBtn";
						var oSaveBut = sap.ui.getCore().byId(saveId);

						var errorMessageButtonId =
							"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--ErrorMessageButton";
						var errorMessageButton = sap.ui.getCore().byId(errorMessageButtonId);

						if (!editMode) {
							if (errorMessageButton) {
								errorMessageButton.attachBrowserEvent("mouseenter", function (oEvt) {
									if (!intExec) {
										errorMessageButton.firePress();
										errorMessageButton.firePress();
									}
								});
								errorMessageButton.attachBrowserEvent("mouseleave", function (oEvt) {
									if (!intExec) {
										errorMessageButton.detachBrowserEvent("mouseenter");
										intExec = true;
									}
								});
							}
							if (oSaveBut) {
								oSaveBut.attachBrowserEvent("click", function (event) {
									that.onPressSave();
									event.stopPropagation();

								});
							}
							editMode = true;
						}

						sap.ushell.Container.setDirtyFlag(true);
						sap.ui.getCore().byId("backBtn").setEnabled(false);

						var oInputControl = oEvent.getSource();
						var quantityValue = oEvent.getParameter("value");

						var rowindex = oEvent.getSource().getParent().getIndex();
						var materialNumber = that.detailTable.getModel().getData().rows[rowindex].MaterialID;
						var reqPlan = that.detailTable.getModel().getData().rows[rowindex].ReqPlan;
						var reqSeg = that.detailTable.getModel().getData().rows[rowindex].ReqSeg;
						var statusChange = that.detailTable.getModel().getData().rows[rowindex].VersionActive;

						that.storeEditedData(quantityValue, materialNumber, statusChange, reqPlan, reqSeg, columnHeader);
						that.validateQuantityValue(oInputControl, quantityValue);
						that.handleErrorMessage(quantityValue, materialNumber, columnHeader, oInputControl);
					}
				});
			}

			return [columnHeader, template, width, tooltip, hAlign];
		},

		onDownloadButtonPressed: function (oEvent) {
			// var that = this;
			var oBundle = this.getView().getModel("i18n").getResourceBundle();

			var errorMessageCount = sap.ui.getCore().getMessageManager().getMessageModel().getData().length;

			var negativeErrorMessage = oBundle.getText("ErrorMessageNegativeQuantity");
			var invalidErrorMessage = oBundle.getText("ErrorMessageForInvalidValueFormat");
			var decimalErrorMessage = oBundle.getText("ErrorMessageDecimal");
			var fractionErrorMessage = oBundle.getText("ErrorMessageFraction");
			var expErrorMessage = oBundle.getText("ErrorMessageExpQuantity");

			var invalidQuantityErrorMessages = sap.ui.getCore().getMessageManager().getMessageModel().getData();

			var errorFlag;
			var invalidErrorCount = 0;

			if (errorMessageCount) {

				for (var qMsg = 0; qMsg < errorMessageCount; qMsg++) {

					if (invalidQuantityErrorMessages[qMsg].message === negativeErrorMessage || invalidQuantityErrorMessages[qMsg].message ===
						invalidErrorMessage || invalidQuantityErrorMessages[qMsg].message === decimalErrorMessage || invalidQuantityErrorMessages[qMsg].message ===
						expErrorMessage || invalidQuantityErrorMessages[
							qMsg]
						.message === fractionErrorMessage) {

						invalidErrorCount++;

						errorFlag = 1;
					}
				}

			}

			var isDataChanged = sap.ushell.Container.getDirtyFlag();

			if (errorFlag) {

				var warningMessage;

				if (invalidErrorCount === 1) {
					warningMessage = oBundle.getText("InvalidEntryMessage");
				} else {
					warningMessage = oBundle.getText("InvalidEntryMessageMultiple");
				}

				sap.m.MessageBox.warning(
					warningMessage, {
						actions: [sap.m.MessageBox.Action.OK],
						emphasizedAction: sap.m.MessageBox.Action.OK
					}
				);

			} else if (isDataChanged === true) {

				var warningUnSavedMessage = oBundle.getText("unsavedDataMessageDownload");
				var actionButtontext = oBundle.getText("ActionButtonUnSaveDataDownload");

				sap.m.MessageBox.warning(
					warningUnSavedMessage, {
						actions: [actionButtontext, sap.m.MessageBox.Action.CANCEL],
						emphasizedAction: actionButtontext,
						onClose: function (sAction) {
							if (sAction !== "CANCEL") {
								that.getTableData();
							}
						}
					}
				);
			} else {
				this.getTableData();
			}
		},

		getTableData: function (oEvent) {
			this.getTableDownloadData();
		},

		getTableDownloadData: function (oEvent) {

			materialExcelRowData = [];

			var oAppCtx = sap.ui.getCore().AppContext;
			var aContexts, sAppId, periodType;

			if (oAppCtx.UploadFlag) {

				aContexts = this.arrSuccessMaterial;

				var periodlList;

				if (oAppCtx.detailData) {
					periodlList = oAppCtx.detailData.materialDetailPeriodList;
				}

				var firstPeriod = periodlList.getData()[0].PeriodText;

				var periodValue = firstPeriod.split(".");

				periodType = periodValue[0].slice(0, 1);

			} else {
				if (oAppCtx.PIRData) {
					aContexts = oAppCtx.PIRData.aContexts;
					periodType = oAppCtx.PIRData.periodType;
				}
			}

			var numberOfPeriods = this.getNumberOfPeriods(periodType);

			var materialCount = aContexts.length;
			var materialTotalCount = materialCount;
			var threashold = 25;

			for (var l = 0; l < materialCount; l = l + threashold) {

				var materialData = [];

				var n = l + threashold;

				for (var t = l; t < n; t++) {

					if (aContexts[t]) {

						materialData.push(aContexts[t]);
					}
				}

				this.getPIRDownloadData(materialData, sAppId, periodType, numberOfPeriods, materialTotalCount);
			}
		},

		getDateOfWeek: function (weekNum, year) {
			var d = (1 + (weekNum - 1) * 7);

			return new Date(year, 0, d);
		},

		getPIRDownloadData: function (materialData, sAppId, periodType, numberOfPeriods, materialTotalCount) {

			var oAppCtx = sap.ui.getCore().AppContext;
			that = this;
			if (materialData.length > 0) {
				var jsonModel = new sap.ui.model.json.JSONModel(materialData);
				sap.ui.getCore().setModel(jsonModel);

				var materialCount = jsonModel.getData().length;
				var materialIdFilter = [];

				for (var matnr = 0; matnr < materialCount; matnr++) {
					var materialNumber, plant, mrpArea, version, ReqType, reqPlan, reqSegment;

					if (oAppCtx.UploadFlag) {

						materialNumber = decodeURIComponent(decodeURIComponent(materialData[matnr].materialNumber));

						plant = materialData[matnr].plant;
						mrpArea = decodeURIComponent(materialData[matnr].mrpArea); //change
						version = materialData[matnr].version;
						ReqType = materialData[matnr].ReqType;
						reqPlan = materialData[matnr].ReqPlan;
						reqSegment = materialData[matnr].ReqSeg;

					} else {
						var path = jsonModel.getData()[matnr].sPath;
						var res = path.split("'");

						materialNumber = decodeURIComponent(decodeURIComponent(res[1]));

						plant = decodeURIComponent(res[3]);
						mrpArea = decodeURIComponent(res[5]);
						ReqType = decodeURIComponent(res[7]);
						version = decodeURIComponent(res[9]);
						reqPlan = decodeURIComponent(res[11]);
						reqSegment = decodeURIComponent(res[13]);

						if (oAppCtx.CreateFlag) {
							version = oAppCtx.PIRData.version;
							ReqType = oAppCtx.PIRData.reqType;
							reqPlan = decodeURIComponent(oAppCtx.PIRData.reqPlan);
							reqSegment = oAppCtx.PIRData.reqSeg;
						}
					}

					var oProductFilter = new sap.ui.model.Filter("Product", sap.ui.model.FilterOperator.EQ, materialNumber);
					var oPlantFilter = new sap.ui.model.Filter("Plant", sap.ui.model.FilterOperator.EQ, plant);
					var oMRPFilter = new sap.ui.model.Filter("MRPArea", sap.ui.model.FilterOperator.EQ, mrpArea);
					var oReqTypeFilter = new sap.ui.model.Filter("PlndIndepRqmtType", sap.ui.model.FilterOperator.EQ, ReqType);
					var oVersionFilter = new sap.ui.model.Filter("PlndIndepRqmtVersion", sap.ui.model.FilterOperator.EQ, version);
					var oReqPlanFilter = new sap.ui.model.Filter("RequirementPlan", sap.ui.model.FilterOperator.EQ, reqPlan);
					var oReqSegmentFilter = new sap.ui.model.Filter("RequirementSegment", sap.ui.model.FilterOperator.EQ, reqSegment);

					var oDataFilter = new sap.ui.model.Filter({
						filters: [oProductFilter, oPlantFilter, oMRPFilter, oVersionFilter, oReqTypeFilter, oReqPlanFilter, oReqSegmentFilter],
						and: true
					});

					materialIdFilter.push(oDataFilter);

				}

				var allPlannedIndepRqmtItemFilter = [];

				var oMaterialFilter = new sap.ui.model.Filter(materialIdFilter, false);
				allPlannedIndepRqmtItemFilter.push(oMaterialFilter);

				var plantStartDate, plantStartYear, plantStartMonth, periodStartDay, periodStartDate;

				if (oAppCtx.UploadFlag) {

					var periodlList;
					if (oAppCtx.detailData) {
						periodlList = oAppCtx.detailData.materialDetailPeriodList;
					}

					var firstPeriod = periodlList.getData()[0].PeriodText;
					plantStartYear = firstPeriod.slice(4, 8);

					if (periodType === "M") {
						periodStartDay = 1;
						plantStartMonth = firstPeriod.slice(1, 3);
						periodStartDate = new Date(plantStartYear, plantStartMonth - 1, periodStartDay + 1);
					} else {
						var weekNumber = firstPeriod.slice(1, 3);
						var dateOfWeek = this.getDateOfWeek(weekNumber, plantStartYear);

						periodStartDay = dateOfWeek.getDate() - dateOfWeek.getDay() + (dateOfWeek.getDay() === 0 ? -6 : 1);
						periodStartDate = new Date(dateOfWeek.getFullYear(), dateOfWeek.getMonth(), periodStartDay + 1);
					}
				} else {

					plantStartDate = this.getView().byId("startDate").getValue();

					var arrSplit = plantStartDate.split("-");
					if (arrSplit.length === 3) {
						if (arrSplit[1].length === 1) {
							arrSplit[1] = "0" + arrSplit[1];
						}

						if (arrSplit[2].length === 1) {
							arrSplit[2] = "0" + arrSplit[2];
						}

					}

					plantStartDate = arrSplit[0] + "-" + arrSplit[1] + "-" + arrSplit[2];

					plantStartDate = new Date(plantStartDate);

					if (periodType === "M") {
						periodStartDay = 1;
					} else {
						periodStartDay = plantStartDate.getDate() - plantStartDate.getDay() + (plantStartDate.getDay() === 0 ? -6 : 1);
					}
					periodStartDate = new Date(plantStartDate.getFullYear(), plantStartDate.getMonth(), periodStartDay + 1);
				}

				var nullValue = null;

				var startDateFilter = [];

				var oPeriodNullFilter = new sap.ui.model.Filter("PlndIndepRqmtPeriodStartDate", sap.ui.model.FilterOperator.EQ,
					nullValue);

				var oPeriodStartDateFilter = new sap.ui.model.Filter("PlndIndepRqmtPeriodStartDate", sap.ui.model.FilterOperator.GE,
					periodStartDate);

				var oDateFilter = new sap.ui.model.Filter({
					filters: [oPeriodNullFilter, oPeriodStartDateFilter],
					and: false
				});

				startDateFilter.push(oDateFilter);

				var oStartDateFilter = new sap.ui.model.Filter(startDateFilter, false);
				allPlannedIndepRqmtItemFilter.push(oStartDateFilter);

				var oPeriodFilter = new sap.ui.model.Filter("PeriodType", sap.ui.model.FilterOperator.EQ, periodType);
				allPlannedIndepRqmtItemFilter.push(oPeriodFilter);

				var allFilters = new sap.ui.model.Filter(allPlannedIndepRqmtItemFilter, true);

				var oModel = this.getOwnerComponent().getModel("pirModel");

				var successMatCount;

				if (oAppCtx.UploadFlag) {
					successMatCount = that.arrSuccessMaterial.length;
				}

				oModel.read("/PlannedIndepRqmtItem?$orderby=Product,Plant,PlndIndepRqmtPeriod asc", {
					filters: [
						allFilters
					],
					success: function (oData) {

						var oResults = oData.results;
						var oBundle = that.getView().getModel("i18n").getResourceBundle();
						materialCount = parseInt(materialCount);

						var totalPeriods = numberOfPeriods * materialCount;

						for (var l = 0; l < totalPeriods; l = l + numberOfPeriods) {

							var materialExcelPeriod = {};
							var n = l + numberOfPeriods;

							if (oResults[l]) {

								materialExcelPeriod["MaterialID"] = "'" + oResults[l].Product;
								materialExcelPeriod["Plant"] = "'" + oResults[l].Plant;
								materialExcelPeriod["MRPArea"] = "'" + decodeURIComponent(oResults[l].MRPArea);
								materialExcelPeriod["Version"] = "'" + oResults[l].PlndIndepRqmtVersion;
								materialExcelPeriod["ReqType"] = oResults[l].PlndIndepRqmtType;

								if (oResults[l].PlndIndepRqmtIsActive === "X") {
									materialExcelPeriod["VersionActive"] = oBundle.getText("Yes");
								} else {
									materialExcelPeriod["VersionActive"] = oBundle.getText("No");
								}
								materialExcelPeriod["ReqPlan"] = oResults[l].RequirementPlan;
								materialExcelPeriod["ReqSeg"] = oResults[l].RequirementSegment;
								materialExcelPeriod["UoM"] = oResults[l].UnitOfMeasure;

								for (var t = l; t < n; t++) {
									materialExcelPeriod[oResults[t].PlndIndepRqmtPeriod] = oResults[t].PlannedQuantity;
								}
							}
							materialExcelRowData.push(materialExcelPeriod);
						}

						var matCount = materialExcelRowData.length;

						if (materialTotalCount === matCount || successMatCount === matCount) {

							var materialExcelColumnData = [];

							var materialHeader = {};
							materialHeader["header"] = "MaterialID";
							materialExcelColumnData.push(materialHeader);

							var materialPlantHeader = {};
							materialPlantHeader["header"] = "Plant";
							materialExcelColumnData.push(materialPlantHeader);

							var materialMRPAreaHeader = {};
							materialMRPAreaHeader["header"] = "MRPArea";
							materialExcelColumnData.push(materialMRPAreaHeader);

							var materialVersionHeader = {};
							materialVersionHeader["header"] = "Version";
							materialExcelColumnData.push(materialVersionHeader);

							var materialRequirementHeader = {};
							materialRequirementHeader["header"] = "ReqType";
							materialExcelColumnData.push(materialRequirementHeader);

							var materialActiveVersionHeader = {};
							materialActiveVersionHeader["header"] = "VersionActive";
							materialExcelColumnData.push(materialActiveVersionHeader);

							var reqPlanHeader = {};
							reqPlanHeader["header"] = "ReqPlan";
							materialExcelColumnData.push(reqPlanHeader);

							var reqSegmentHeader = {};
							reqSegmentHeader["header"] = "ReqSeg";
							materialExcelColumnData.push(reqSegmentHeader);

							var unitMeasureHeader = {};
							unitMeasureHeader["header"] = "UoM";
							materialExcelColumnData.push(unitMeasureHeader);

							for (var d = 0; d < numberOfPeriods; d++) {
								var materialMonthColum = {};

								materialMonthColum["header"] = oResults[d].PlndIndepRqmtPeriod;
								materialExcelColumnData.push(materialMonthColum);
							}

							that.onCSVDownload(materialExcelRowData, materialExcelColumnData);
						}
					},
					error: function (errorMessage) {
						var errorMessageText = errorMessage.message + " - " + errorMessage.statusText;
						sap.m.MessageBox.error(
							errorMessageText, {
								actions: sap.m.MessageBox.Action.CLOSE
							}
						);
					}
				});
			}
		},

		onCSVDownload: sap.m.Table.prototype.exportData || function (rowData, columnData) {

			var aTemplate = [];
			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var sMaterialHeader = oBundle.getText("MaterialDetailTableColumnHeader");

			rowData.sort(function (a, b) {
				return (a.MaterialID > b.MaterialID) ? 1 : ((b.MaterialID > a.MaterialID) ? -1 : 0);
			});

			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setData({
				columns: columnData,
				rows: rowData
			});

			for (var i = 0; i < columnData.length; i++) {
				var oColumn = {
					name: columnData[i].header,
					template: {
						content: {
							path: columnData[i].header
						}
					}
				};
				if (columnData[i].header === sMaterialHeader.trim()) {
					oColumn.template.content.path = "MaterialID";
				}
				aTemplate.push(oColumn);
			}

			var oExport = new sap.ui.core.util.Export({

				exportType: new sap.ui.core.util.ExportTypeCSV({
					separatorChar: ",",
					fileExtension: "csv",
					charset: "UTF-8"
				}),

				models: oModel,
				rows: {
					path: "/rows"
				},
				columns: aTemplate
			});

			oExport.saveFile('Material_Details').always(function () {
				this.destroy();
			});

		},

		onAfterRendering: function (Event) {

			var errorMessageButtonId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--ErrorMessageButton";
			var errorMessageButton = sap.ui.getCore().byId(errorMessageButtonId);
			var saveId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--SaveDataBtn";
			var saveBut = sap.ui.getCore().byId(saveId);

			var oAppCtx = sap.ui.getCore().AppContext;
			if (oAppCtx) {
				var upFlag = oAppCtx.UploadFlag;

				if (upFlag === true) {

					var oRows = this.detailTable.getRows();
					var rlength = this.detailTable.getModel().getData().rows.length;
					for (var i = 0; i < rlength; i++) {

						if (oRows[i]) {
							var oCells = oRows[i].getCells();
							for (var k = 5; k < oCells.length; k++) {
								if (oCells[k].getValue() || oCells[k].getValue() === "") {
									that.validateQuantityValue(oCells[k], oCells[k].getValue());
									var colHeader = this.detailTable.getColumns()[k].getLabel().getText();

									that.handleErrorMessage(oCells[k].getValue(), oCells[0].getText(), colHeader, oCells[k]);
								}

							}
						}
					}

					if (!editMode) {
						if (saveBut) {
							saveBut.attachBrowserEvent("click", function (event) {
								that.onPressSave();
								event.stopPropagation();
							});
						}

						if (errorMessageButton) {
							errorMessageButton.attachBrowserEvent("mouseenter", function (oEvt) {
								if (!intExec) {
									errorMessageButton.firePress();
									errorMessageButton.firePress();
								}
							});

							errorMessageButton.attachBrowserEvent("mouseleave", function (oEvt) {
								if (!intExec) {
									errorMessageButton.detachBrowserEvent("mouseenter");
									intExec = true;
								}
							});
						}
						editMode = true;
					}
					this.onChange();
				}
			}

		},

		onChange: function () {

			var saveId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--SaveDataBtn";
			var saveBut = sap.ui.getCore().byId(saveId);

			if (saveBut) {
				saveBut.setVisible(true);
			} else {
				return;
			}

			var oAppCtx = sap.ui.getCore().AppContext;
			oAppCtx.changed = true;

			var oExcelItem = {};
			this.saveHeaderData = [];

			if (!editMode) {
				if (saveBut) {
					saveBut.attachBrowserEvent("click", function (event) {
						that.onPressSave();
						event.stopPropagation();
					});
				}

				var errorMessageButtonId =
					"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--ErrorMessageButton";
				var errorMessageButton = sap.ui.getCore().byId(errorMessageButtonId);

				if (errorMessageButton) {
					errorMessageButton.attachBrowserEvent("mouseenter", function (oEvt) {
						if (!intExec) {
							errorMessageButton.firePress();
							errorMessageButton.firePress();
						}
					});

					errorMessageButton.attachBrowserEvent("mouseleave", function (oEvt) {
						if (!intExec) {
							errorMessageButton.detachBrowserEvent("mouseenter");
							intExec = true;
						}
					});
				}
				editMode = true;
			}

			if (oAppCtx) {
				if (oAppCtx.UploadFlag) {

					oAppCtx.changed = true;

					var oExModel = this.detailTable.getModel();
					var exData = oExModel.getData();
					var exRows = exData.rows;

					for (var i = 0; i < exRows.length; i++) {
						var row = exRows[i];

						var exMatId, exPlant, exMrp, exVersion, exPeriodType, exReqType, exReqPlan, exReqSeg, statusChange;

						var arrData = row.MaterialID.split(" (");

						exMatId = arrData[0].trim();
						var arrDataKeys = arrData[1].split(" / "); //change
						exPlant = arrDataKeys[0].trim();
						exMrp = arrDataKeys[1].trim();
						exVersion = arrDataKeys[2].trim();
						exReqType = arrDataKeys[3].split(")")[0].trim();
						statusChange = row.VersionActive;
						exReqPlan = row.ReqPlan;
						exReqSeg = row.ReqSeg;

						var arrKeys = Object.keys(row);
						var arrValues = Object.keys(row).map(function (e) {
							return row[e];
						});

						exPeriodType = arrKeys[9].substr(0, 1);
						for (var j = 9; j < arrKeys.length; j++) {
							var qValue = arrValues[j];

							var year = arrKeys[j].substr(4, arrKeys[j].length);
							var month = arrKeys[j].substr(1, 2);
							var period = year + month;

							if (!isNaN(qValue)) {

								oExcelItem = {
									materialNumber: exMatId,
									plant: exPlant,
									mrpArea: exMrp,
									version: exVersion,
									ReqType: exReqType,
									Status: statusChange,
									ReqPlan: exReqPlan,
									ReqSeg: exReqSeg,
									PeriodType: exPeriodType,
									PlndIndepRqmtPeriod: period,
									quantityValue: arrValues[j]
								};

								this.saveHeaderData.push(oExcelItem);
							}

						}
					}
				}
			}

		},

		storeHeaderEditedData: function (rowData, materialNumber, statusChange, reqPlan, reqSeg, columnHeader) {

			var arrData = materialNumber.split(" (");

			var exMatId = arrData[0].trim();
			var arrDataKeys = arrData[1].split(" / "); //change
			var exPlant = arrDataKeys[0].trim();
			var exMrp = arrDataKeys[1].trim();
			var exVersion = arrDataKeys[2].trim();
			var exReqType = arrDataKeys[3].split(")")[0].trim();
			var status = statusChange;
			var exReqPlan = reqPlan;
			var exReqSeg = reqSeg;

			var saveHeaderItems = {};
			var propt, sPeriodType, sPlndIndepRqmtPeriod;
			if (this.saveHeaderData.length > 0) {
				var found = false;
				for (var i = 0; i < this.saveHeaderData.length; i++) {

					if (

						(this.saveHeaderData[i].materialNumber === exMatId)

						&& (this.saveHeaderData[i].plant === exPlant) && (this.saveHeaderData[i].mrpArea === exMrp) &&
						(this.saveHeaderData[i].version === exVersion)

						&& (this.saveHeaderData[i].ReqType === exReqType)

						&& (this.saveHeaderData[i].ReqPlan === exReqPlan)

						&& (this.saveHeaderData[i].ReqSeg === exReqSeg)
					) {
						this.saveHeaderData[i].Status = status;
						found = true;
					}
				}
				if (!found) {
					for ( propt in rowData) {
						if ((propt.startsWith("M") || propt.startsWith("W")) && (propt !== "MaterialID") && (propt !== "MRPArea")) {

							 sPeriodType = propt.substr(0, 1);
							 sPlndIndepRqmtPeriod = propt.substr(4, 4) + propt.substr(1, 2);

							saveHeaderItems = {
								materialNumber: exMatId,
								plant: exPlant,
								mrpArea: exMrp,
								version: exVersion,
								PeriodType: sPeriodType,
								PlndIndepRqmtPeriod: sPlndIndepRqmtPeriod,
								quantityValue: rowData[propt].toString(),
								ReqType: exReqType,
								Status: status,
								ReqPlan: exReqPlan,
								ReqSeg: exReqSeg

							};
							this.saveHeaderData.push(saveHeaderItems);
						}
					}
				}
			} else {
				for (propt in rowData) {
					if ((propt.startsWith("M") || propt.startsWith("W")) && (propt !== "MaterialID") && (propt !== "MRPArea")) {

						sPeriodType = propt.substr(0, 1);
						sPlndIndepRqmtPeriod = propt.substr(4, 4) + propt.substr(1, 2);
						saveHeaderItems = {
							materialNumber: exMatId,
							plant: exPlant,
							mrpArea: exMrp,
							version: exVersion,
							PeriodType: sPeriodType,
							PlndIndepRqmtPeriod: sPlndIndepRqmtPeriod,
							quantityValue: rowData[propt].toString(),
							ReqType: exReqType,
							Status: statusChange,
							ReqPlan: exReqPlan,
							ReqSeg: exReqSeg
						};
						this.saveHeaderData.push(saveHeaderItems);

					}

				}
			}

			var oModelSave = new sap.ui.model.json.JSONModel();
			oModelSave.setData(this.saveHeaderData);
		},
		storeEditedData: function (quantityValue, materialNumber, statusChange, reqPlan, reqSeg, columnHeader) {

			var arrData = materialNumber.split(" (");

			var exMatId = arrData[0].trim();
			var arrDataKeys = arrData[1].split(" / "); //change
			var exPlant = arrDataKeys[0].trim();
			var exMrp = arrDataKeys[1].trim();
			var exVersion = arrDataKeys[2].trim();
			var exReqType = arrDataKeys[3].split(")")[0].trim();
			// statusChange = statusChange;
			var exReqPlan = reqPlan;
			var exReqSeg = reqSeg;

			var sPeriodType = columnHeader.substr(0, 1);
			var sPlndIndepRqmtPeriod = columnHeader.substr(4, 4) + columnHeader.substr(1, 2);

			var saveHeaderItems = {};

			if (this.saveHeaderData.length > 0) {
				var found = false;
				for (var i = 0; i < this.saveHeaderData.length; i++) {
					if (

						(this.saveHeaderData[i].materialNumber === exMatId)

						&& (this.saveHeaderData[i].plant === exPlant) && (this.saveHeaderData[i].mrpArea === exMrp) &&
						(this.saveHeaderData[i].version === exVersion)

						&& (this.saveHeaderData[i].PlndIndepRqmtPeriod === sPlndIndepRqmtPeriod)

						&& (this.saveHeaderData[i].ReqType === exReqType)

						&& (this.saveHeaderData[i].ReqPlan === exReqPlan)

						&& (this.saveHeaderData[i].ReqSeg === exReqSeg)

					) {
						this.saveHeaderData[i].quantityValue = quantityValue;
						found = true;
						break;
					}
				}
				if (!found) {

					saveHeaderItems = {
						materialNumber: exMatId,

						plant: exPlant,
						mrpArea: exMrp,
						version: exVersion,
						PeriodType: sPeriodType,
						PlndIndepRqmtPeriod: sPlndIndepRqmtPeriod,
						quantityValue: quantityValue,
						ReqType: exReqType,
						Status: statusChange,
						ReqPlan: exReqPlan,
						ReqSeg: exReqSeg

					};
					this.saveHeaderData.push(saveHeaderItems);
				}
			} else {

				saveHeaderItems = {
					materialNumber: exMatId,
					plant: exPlant,
					mrpArea: exMrp,
					version: exVersion,

					PeriodType: sPeriodType,
					PlndIndepRqmtPeriod: sPlndIndepRqmtPeriod,
					quantityValue: quantityValue,

					ReqType: exReqType,
					Status: statusChange,
					ReqPlan: exReqPlan,
					ReqSeg: exReqSeg
				};
				this.saveHeaderData.push(saveHeaderItems);
			}

			var oModelSave = new sap.ui.model.json.JSONModel();
			oModelSave.setData(this.saveHeaderData);
		},

		handleErrorMessage: function (quantityValue, materialNumber, columnHeader, oInputControl) {

			var decimalPart, fractionPart, numDecimals, numFraction, i;
			var regex = /^(0|[1-9]\d*)(\.\d+)?$/;

			var oBundle = this.getView().getModel("i18n").getResourceBundle();

			var errorMessageButtonId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--ErrorMessageButton";
			var errorMessageButton = sap.ui.getCore().byId(errorMessageButtonId);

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

			var errorID = materialNumber + "-" + columnHeader;
			var errorIdentifier = materialNumber + " - " + columnHeader;

			var rowHeader = materialNumber.split("(");
			var materialID = rowHeader[0];

			var description = oBundle.getText("ColumnHeaderMaterial") + ": " + materialID + "\n" +
				oBundle.getText("HPlanningPeriod") + ": " + columnHeader;

			this.aErrorMessages = sap.ui.getCore().getMessageManager().getMessageModel().getData();

			if (quantityValue === "") {
				var errorInvalidFormatMessage = new sap.ui.core.message.Message({
					id: errorID,
					type: sap.ui.core.MessageType.Error,
					message: oBundle.getText("ErrorMessageForInvalidValueFormat"),
					description: description,
					additionalText: errorIdentifier
				});

				var errorMessageInavalidFound = 0;
				if (this.aErrorMessages.length) {
					for (var l = 0; l < this.aErrorMessages.length; l++) {
						if (this.aErrorMessages[l].id === errorID) {
							if (this.aErrorMessages[l].message === oBundle.getText("ErrorMessageNegativeQuantity")) {
								sap.ui.getCore().getMessageManager().removeMessages(this.aErrorMessages[l]);
							} else if (this.aErrorMessages[l].message === oBundle.getText("ErrorMessageDecimal")) {
								sap.ui.getCore().getMessageManager().removeMessages(this.aErrorMessages[l]);
							} else if (this.aErrorMessages[l].message === oBundle.getText("ErrorMessageFraction")) {
								sap.ui.getCore().getMessageManager().removeMessages(this.aErrorMessages[l]);
							} else if (this.aErrorMessages[l].message === oBundle.getText("ErrorMessageExpQuantity")) {
								sap.ui.getCore().getMessageManager().removeMessages(this.aErrorMessages[l]);
							} else {
								errorMessageInavalidFound = 1;
							}
						}
					}
					if (!errorMessageInavalidFound) {
						sap.ui.getCore().getMessageManager().addMessages(errorInvalidFormatMessage);
					}
				} else {
					sap.ui.getCore().getMessageManager().addMessages(errorInvalidFormatMessage);
				}

			} else if (quantityValue < 0) {

				var errorNegativeMessage = new sap.ui.core.message.Message({
					id: errorID,
					type: sap.ui.core.MessageType.Error,
					message: oBundle.getText("ErrorMessageNegativeQuantity"),
					description: description
				});

				if (this.aErrorMessages.length) {
					var errorMessageNegative = 0;
					for (i = 0; i < this.aErrorMessages.length; i++) {
						if (this.aErrorMessages[i].id === errorID) {
							if (this.aErrorMessages[i].message === oBundle.getText("ErrorMessageForInvalidValueFormat")) {
								sap.ui.getCore().getMessageManager().removeMessages(this.aErrorMessages[i]);
							} else {
								errorMessageNegative = 1;
							}
						}
					}
					if (!errorMessageNegative) {
						sap.ui.getCore().getMessageManager().addMessages(errorNegativeMessage);
					}
				} else {
					sap.ui.getCore().getMessageManager().addMessages(errorNegativeMessage);
				}

			} else if (numDecimals > 10) {

				var errorDecimalsMessage = new sap.ui.core.message.Message({
					id: errorID,
					type: sap.ui.core.MessageType.Error,
					message: oBundle.getText("ErrorMessageDecimal"),
					description: description,
					additionalText: errorIdentifier
				});

				if (this.aErrorMessages.length) {
					var errorMessageDecimalFound = 0;
					for (var j = 0; j < this.aErrorMessages.length; j++) {
						if (this.aErrorMessages[j].id === errorID) {
							if (this.aErrorMessages[j].message === oBundle.getText("ErrorMessageForInvalidValueFormat")) {
								sap.ui.getCore().getMessageManager().removeMessages(this.aErrorMessages[j]);
							} else {
								errorMessageDecimalFound = 1;
							}
						}
					}
					if (!errorMessageDecimalFound) {
						sap.ui.getCore().getMessageManager().addMessages(errorDecimalsMessage);
					}
				} else {
					sap.ui.getCore().getMessageManager().addMessages(errorDecimalsMessage);
				}
			} else if (numFraction > 3) {

				var errorFractionMessage = new sap.ui.core.message.Message({
					id: errorID,
					type: sap.ui.core.MessageType.Error,
					message: oBundle.getText("ErrorMessageFraction"),
					description: description,
					additionalText: errorIdentifier
				});

				var errorMessageFractionFound = 0;
				if (this.aErrorMessages.length) {
					for (var k = 0; k < this.aErrorMessages.length; k++) {
						if (this.aErrorMessages[k].id === errorID) {
							if (this.aErrorMessages[k].message === oBundle.getText("ErrorMessageForInvalidValueFormat")) {
								sap.ui.getCore().getMessageManager().removeMessages(this.aErrorMessages[k]);
							} else {
								errorMessageFractionFound = 1;
							}
						}
					}
					if (!errorMessageFractionFound) {
						sap.ui.getCore().getMessageManager().addMessages(errorFractionMessage);
					}
				} else {
					sap.ui.getCore().getMessageManager().addMessages(errorFractionMessage);
				}
			} else if (!(quantityValue.match(regex)) || !(quantityValue.match(regex)) || !(regex.test(quantityValue))) {
				var errorExpMessage = new sap.ui.core.message.Message({
					id: errorID,
					type: sap.ui.core.MessageType.Error,
					message: oBundle.getText("ErrorMessageExpQuantity"),
					description: description
				});

				if (this.aErrorMessages.length) {
					var errorMessageExp = 0;
					for (i = 0; i < this.aErrorMessages.length; i++) {
						if (this.aErrorMessages[i].id === errorID) {
							if (this.aErrorMessages[i].message === oBundle.getText("ErrorMessageForInvalidValueFormat")) {
								sap.ui.getCore().getMessageManager().removeMessages(this.aErrorMessages[i]);
							} else {
								errorMessageExp = 1;
							}
						}
					}
					if (!errorMessageExp) {
						sap.ui.getCore().getMessageManager().addMessages(errorExpMessage);
					}
				} else {
					sap.ui.getCore().getMessageManager().addMessages(errorExpMessage);
				}
			} else {
				for (var m = 0; m < this.aErrorMessages.length; m++) {
					if (this.aErrorMessages[m].id === errorID) {
						sap.ui.getCore().getMessageManager().removeMessages(this.aErrorMessages[m]);
					}
				}
				errorMessageButton.setVisible(false);
			}

			var errorMessageCount = sap.ui.getCore().getMessageManager().getMessageModel().getData().length;

			if (errorMessageCount) {
				errorMessageButton.setText(errorMessageCount);
				errorMessageButton.setVisible(true);
			}

		},

		validateQuantityValue: function (oInputControl, quantityValue) {

			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var regex = /^(0|[1-9]\d*)(\.\d+)?$/;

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
				oInputControl.setValueStateText(oBundle.getText("ErrorMessageForInvalidValueFormat"));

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
			} else if (!(quantityValue.match(regex)) || !(regex.test(quantityValue))) {
				oInputControl.setValueState(sap.ui.core.ValueState.Error);
				oInputControl.setValueStateText(oBundle.getText("ErrorMessageExpQuantity"));
				quantityErrorFlag = true;
			} else {
				oInputControl.setValueState(sap.ui.core.ValueState.None);
				quantityErrorFlag = false;
			}
		},

		validateQuantity: function (oEvent) {

			var oInputControl = oEvent.getSource();
			var quantityValue = oEvent.getParameter("value");
			var regex = /^([0-9]\d*)(\.\d+)?$/;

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
				oInputControl.setValueStateText(oBundle.getText("ErrorMessageForInvalidValueFormat"));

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
			} else if (!(quantityValue.match(regex)) || !(quantityValue.match(regex)) || !(regex.test(quantityValue))) {
				oInputControl.setValueState(sap.ui.core.ValueState.Error);
				oInputControl.setValueStateText(oBundle.getText("ErrorMessageExpQuantity"));
				quantityErrorFlag = true;
			} else {

				oInputControl.setValueState(sap.ui.core.ValueState.None);
				quantityErrorFlag = false;
			}
		},
		
		onMassEditPressed: function () {
			var oAppCtx = sap.ui.getCore().AppContext;
			var oBundle = this.getView().getModel("i18n").getResourceBundle();

			var errorMessageCount = sap.ui.getCore().getMessageManager().getMessageModel().getData().length;

			var negativeErrorMessage = oBundle.getText("ErrorMessageNegativeQuantity");
			var invalidErrorMessage = oBundle.getText("ErrorMessageForInvalidValueFormat");
			var decimalErrorMessage = oBundle.getText("ErrorMessageDecimal");
			var fractionErrorMessage = oBundle.getText("ErrorMessageFraction");

			var invalidQuantityErrorMessages = sap.ui.getCore().getMessageManager().getMessageModel().getData();

			var errorFlag;
			var invalidErrorCount = 0;

			if (errorMessageCount) {

				for (var qMsg = 0; qMsg < errorMessageCount; qMsg++) {

					if (invalidQuantityErrorMessages[qMsg].message === negativeErrorMessage || invalidQuantityErrorMessages[qMsg].message ===
						invalidErrorMessage || invalidQuantityErrorMessages[qMsg].message === decimalErrorMessage || invalidQuantityErrorMessages[
							qMsg]
						.message === fractionErrorMessage) {

						invalidErrorCount++;

						errorFlag = 1;
					}
				}

			}

			if (errorFlag) {

				var warningMessage;

				if (invalidErrorCount === 1) {
					warningMessage = oBundle.getText("InvalidEntryMessage");
				} else {
					warningMessage = oBundle.getText("InvalidEntryMessageMultiple");
				}

				sap.m.MessageBox.warning(
					warningMessage, {
						actions: [sap.m.MessageBox.Action.OK],
						emphasizedAction: sap.m.MessageBox.Action.OK
					}
				);

				return;
			}

			that = this;
			sAppIdMD = oAppCtx.detailData.sAppId;

			var saveId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--SaveDataBtn";
			var saveBut = sap.ui.getCore().byId(saveId);

			if (saveBut) {
				saveBut.setVisible(true);
			}

			oAppCtx.changed = true;

			if (!editMode) {
				if (saveBut) {
					saveBut.attachBrowserEvent("click", function (event) {
						that.onPressSave();
						event.stopPropagation();
					});
				}

				var errorMessageButtonId =
					"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--ErrorMessageButton";
				var errorMessageButton = sap.ui.getCore().byId(errorMessageButtonId);

				if (errorMessageButton) {
					errorMessageButton.attachBrowserEvent("mouseenter", function (oEvt) {
						if (!intExec) {
							errorMessageButton.firePress();
							errorMessageButton.firePress();
						}
					});

					errorMessageButton.attachBrowserEvent("mouseleave", function (oEvt) {
						if (!intExec) {
							errorMessageButton.detachBrowserEvent("mouseenter");
							intExec = true;
						}
					});
				}
				editMode = true;
			}

			var periodlList;
			var periodList;

			if (oAppCtx.detailData) {
				periodlList = oAppCtx.detailData.materialDetailPeriodList;
			}

			if (!this._oDialog) {
				this._oDialog = sap.ui.xmlfragment("zns.zf_ftp.pir_upload_program.ext.fragment.MassEditDialog", this);

				this.getView().addDependent(this._oDialog);
			}

			periodList = sap.ui.getCore().byId("periodList");
			periodList.setModel(periodlList, "periodlList");

			var rowData;

			if (oAppCtx.detailData) {
				rowData = oAppCtx.detailData.materialDetailRowData;
			}

			var data;

			var isPresentDate = this.checkPresentDate();

			if (isPresentDate) {

				data = [{
					key: "ref",
					text: oBundle.getText("ProposedQuantityDropDownCopyQuantity")
				}, {
					key: "new",
					text: oBundle.getText("ProposedQuantityDropDownEnterQuantity")
				}, {
					key: "forecast",
					text: oBundle.getText("ProposedQuantityDropDownForecastQuantity")
				}];
			} else {

				data = [{
					key: 'ref',
					text: oBundle.getText("ProposedQuantityDropDownCopyQuantity")
				}, {
					key: 'new',
					text: oBundle.getText("ProposedQuantityDropDownEnterQuantity")
				}];

			}

			if (rowData.length === 1) {
				data.splice(0, 1);
			}

			var model = new sap.ui.model.json.JSONModel();
			model.setData(data);
			this.getView().setModel(model, 'selValue');

			var qtyField = sap.ui.getCore().byId("quantity");

			qtyField.setVisible(false);

			var pInput = sap.ui.getCore().byId("periodsInput");

			pInput.destroyTokens();
			this._oDialog.open();
		},

		onListChange: function (oEvent) {

			sap.ui.getCore().byId("listId").setValueState(sap.ui.core.ValueState.None);
			sap.ui.getCore().byId("quantity").setValueState(sap.ui.core.ValueState.None);

			quantityErrorFlag = false;
			var selItem = oEvent.getParameter("selectedItem");
			if (!selItem) {
				return;
			}
			var selKey = selItem.getProperty("key");
			var qtyField = sap.ui.getCore().byId("quantity");
			var valHelp = sap.ui.getCore().byId("valuehelp1");
			valHelp.destroyTokens();

			qtyField.setValue("");

			valHelp.setValue("");

			if (selKey === "new") {
				qtyField.setVisible(true);
				qtyField.setValue("");
				qtyField.setEditable(true);
				valHelp.setVisible(false);
			} else if (selKey === "ref") {
				qtyField.setVisible(false);
				valHelp.setVisible(true);
			} else if (selKey === "forecast") {
				qtyField.setVisible(false);
				valHelp.setVisible(false);
			}
		},

		checkPresentDate: function () {

			var oAppCtx = sap.ui.getCore().AppContext;

			var periodlList;

			if (oAppCtx.detailData) {
				periodlList = oAppCtx.detailData.materialDetailPeriodList;
			}

			var plantStartDate, plantStartYear, plantStartMonth, plantStartDay;

			var firstPeriod = periodlList.getData()[0].PeriodText;
			plantStartYear = firstPeriod.slice(4, 8);

			var periodType = firstPeriod.slice(0, 1);

			var isPresentDate = 0;

			var currentDate = new Date();

			var onejan = new Date(currentDate.getFullYear(), 0, 1);
			var currentWeekNumber = this.getWeek(currentDate);

			if (oAppCtx.UploadFlag) {

				if (periodType === "M") {
					plantStartMonth = firstPeriod.slice(1, 3);
					plantStartDay = 1;
					plantStartDate = new Date(plantStartYear, plantStartMonth - 1, plantStartDay + 1);

					plantStartDate = plantStartDate.getFullYear() + "-" + plantStartDate.getMonth();
					currentDate = currentDate.getFullYear() + "-" + currentDate.getMonth();

					if (plantStartDate === currentDate) {

						isPresentDate = 1;
					}

				} else {

					if (currentWeekNumber < 10) {
						currentWeekNumber = "0" + currentWeekNumber;
					}

					var uploadWeekNumber = firstPeriod.slice(1, 3);

					plantStartDate = plantStartYear + "-" + uploadWeekNumber;

					currentDate = currentDate.getFullYear() + "-" + currentWeekNumber;

					if (plantStartDate === currentDate) {

						isPresentDate = 1;
					}
				}
			} else {

				plantStartDate = this.getView().byId("startDate").getValue();
				plantStartDate = new Date(plantStartDate);

				if (periodType === "M") {

					plantStartDate = plantStartDate.getFullYear() + "-" + plantStartDate.getMonth();
					currentDate = currentDate.getFullYear() + "-" + currentDate.getMonth();

					if (plantStartDate === currentDate) {

						isPresentDate = 1;
					}

				} else {

					var plantStartWeekNumber = this.getWeek(plantStartDate);

					plantStartDate = plantStartYear + "-" + plantStartWeekNumber;

					currentDate = currentDate.getFullYear() + "-" + currentWeekNumber;

					if (plantStartDate === currentDate) {

						isPresentDate = 1;
					}

				}

			}

			return isPresentDate;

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

		onForecastDataPressed: function () {

			var oAppCtx = sap.ui.getCore().AppContext;
			var periodType;

			materialForecastData = [];

			var contextData;

			if (oAppCtx.UploadFlag) {

				contextData = oAppCtx.detailData.materialDetailRowData;

				var periodlList;

				if (oAppCtx.detailData) {
					periodlList = oAppCtx.detailData.materialDetailPeriodList;
				}

				var firstPeriod = periodlList.getData()[0].PeriodText;

				var periodValue = firstPeriod.split(".");

				periodType = periodValue[0].slice(0, 1);

			} else {
				if (oAppCtx.PIRData) {
					contextData = oAppCtx.PIRData.aContexts;
					periodType = oAppCtx.PIRData.periodType;
				}
			}

			var materialCount = contextData.length;
			var materialTotalCount = materialCount;
			var threashold = 25;

			for (var l = 0; l < materialCount; l = l + threashold) {

				var materialData = [];

				var n = l + threashold;

				for (var t = l; t < n; t++) {

					if (contextData[t]) {

						materialData.push(contextData[t]);
					}
				}

				this.prepareForecastFilter(materialData, periodType, materialTotalCount);
			}
		},

		prepareForecastFilter: function (materialData, periodType, materialTotalCount) {
			var oAppCtx = sap.ui.getCore().AppContext;
			that = this;

			var materialIdFilter = [];

			for (var j = 0; j < materialData.length; j++) {
				var materialNumber, plant, mrpArea, version, arrContext, ReqType, reqPlan, reqSeg;

				if (oAppCtx.UploadFlag) {

					materialNumber = materialData[j].MaterialID.split("(")[0];
					plant = materialData[j].Plant;
					mrpArea = materialData[j].MRPArea;
					version = materialData[j].Version;
					ReqType = materialData[j].ReqType;
					reqPlan = materialData[j].ReqPlan;
					reqSeg = materialData[j].ReqSeg;

				} else {
					arrContext = materialData[j].sPath.split("'");

					materialNumber = decodeURIComponent(decodeURIComponent(arrContext[1]));

					plant = arrContext[3];
					mrpArea = decodeURIComponent(arrContext[5]);
					ReqType = arrContext[7];
					version = arrContext[9];
					reqPlan = arrContext[11];
					reqSeg = arrContext[13];

					if (oAppCtx.CreateFlag) {

						version = oAppCtx.PIRData.version;
						ReqType = oAppCtx.PIRData.reqType;
						reqPlan = oAppCtx.PIRData.reqPlan;
						reqSeg = oAppCtx.PIRData.reqSeg;
					}
				}

				var oProductFilter = new sap.ui.model.Filter("Product", sap.ui.model.FilterOperator.EQ, materialNumber);
				var oPlantFilter = new sap.ui.model.Filter("Plant", sap.ui.model.FilterOperator.EQ, plant);
				var oMRPFilter = new sap.ui.model.Filter("MRPArea", sap.ui.model.FilterOperator.EQ, mrpArea);
				var oReqTypeFilter = new sap.ui.model.Filter("PlndIndepRqmtType", sap.ui.model.FilterOperator.EQ, ReqType);
				var oVersionFilter = new sap.ui.model.Filter("PlndIndepRqmtVersion", sap.ui.model.FilterOperator.EQ, version);
				var oReqPlanFilter = new sap.ui.model.Filter("RequirementPlan", sap.ui.model.FilterOperator.EQ, reqPlan);
				var oReqSegmentFilter = new sap.ui.model.Filter("RequirementSegment", sap.ui.model.FilterOperator.EQ, reqSeg);

				var oDataFilter = new sap.ui.model.Filter({
					filters: [oProductFilter, oPlantFilter, oMRPFilter, oReqTypeFilter, oVersionFilter, oReqPlanFilter, oReqSegmentFilter],
					and: true
				});

				materialIdFilter.push(oDataFilter);
			}

			var allPlannedIndepRqmtItemFilter = [];

			// Adding  Filters belonging to Material
			var oMaterialFilter = new sap.ui.model.Filter(materialIdFilter, false);
			allPlannedIndepRqmtItemFilter.push(oMaterialFilter);

			//Adding Period Filter
			var oPeriodFilter = new sap.ui.model.Filter("PeriodType", sap.ui.model.FilterOperator.EQ, periodType);
			allPlannedIndepRqmtItemFilter.push(oPeriodFilter);

			//Combining Filter Together
			var allFilters = new sap.ui.model.Filter(allPlannedIndepRqmtItemFilter, true);

			this.getForecastData(allFilters, materialTotalCount, materialData);

		},

		getForecastData: function (allFilters, materialTotalCount, materialData) {

			var oModel = this.getOwnerComponent().getModel("pirModel");

			oModel.read("/PlannedIndepRqmtForecast?orderby=Product,Plant,PlndIndepRqmtPeriod asc", {
				filters: [
					allFilters
				],
				success: function (oData) {

					var oResults = oData.results;

					that.transposeForecastData(oResults, materialData, materialTotalCount);

				},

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

		transposeForecastData: function (forecastData, materialData, materialTotalCount) {

			var oAppCtx = sap.ui.getCore().AppContext;
			var matID;
			var forecastDataCount = forecastData.length;

			for (var row = 0; row < materialData.length; row++) {

				var materialPeriod = {},
				arrContext;

				if (oAppCtx.UploadFlag) {

					matID = materialData[row].MaterialID.split("(")[0].trim();
				} else {
					arrContext = materialData[row].sPath.split("'");
					 matID = arrContext[1];
					matID = decodeURIComponent(decodeURIComponent(matID));
				}

				for (var d = 0; d < forecastDataCount; d++) {

					if (matID === forecastData[d].Product) {

						materialPeriod["MaterialID"] = forecastData[d].Product;

						var forecastPeriod = forecastData[d].ForecastPeriod;

						if (forecastPeriod) {
							materialPeriod[forecastPeriod] = forecastData[d].ForecastQuantity;
						}
					}
				}
				materialForecastData.push(materialPeriod);
			}
			
			var matCount = materialForecastData.length;

			if (materialTotalCount === matCount) {

				materialForecastData.sort(function (a, b) {
					return (a.MaterialID > b.MaterialID) ? 1 : ((b.MaterialID > a.MaterialID) ? -1 : 0);
				});

				this.oMaterialForecastModel = new sap.ui.model.json.JSONModel();
				this.oMaterialForecastModel.setData({
					rows: materialForecastData
				});

				this._fnOnPressOK();

			}
		},

		hideBusyIndicator: function () {
			sap.ui.core.BusyIndicator.hide();
		},

		showBusyIndicator: function (iDuration, iDelay) {
			sap.ui.core.BusyIndicator.show(0);
		},

		onPressOk: function () {
			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var periodTokens = sap.ui.getCore().byId("periodsInput").getTokens();
			var sInpVal = sap.ui.getCore().byId("periodsInput")._getInputValue();
			if (sInpVal !== "") {
				sap.ui.getCore().byId("periodsInput").setValueState(sap.ui.core.ValueState.Error);
				return;
			} else {
				sap.ui.getCore().byId("periodsInput").setValueState(sap.ui.core.ValueState.None);
			}

			if (periodTokens.length === 0) {
				sap.ui.getCore().byId("periodsInput").setValueState(sap.ui.core.ValueState.Error);
				return;
			} else {
				sap.ui.getCore().byId("periodsInput").setValueState(sap.ui.core.ValueState.None);
			}

			var listId = sap.ui.getCore().byId("listId");

			var selKey = listId.getSelectedKey();

			if (selKey === "") {
				listId.setValueState(sap.ui.core.ValueState.Error);
				return;
			} else {
				listId.setValueState(sap.ui.core.ValueState.None);
			}

			var valHelp = sap.ui.getCore().byId("valuehelp1");

			if (selKey === "ref") {
				if (valHelp.getTokens().length === 0) {
					valHelp.setValueState(sap.ui.core.ValueState.Error);
					return;
				} else {
					valHelp.setValueState(sap.ui.core.ValueState.None);
				}
			}

			that = this;

			if (selKey === "ref") {
				var sUomPrev = "";
				var sUomNxt;

				var oAppCtx = sap.ui.getCore().AppContext;
				var rowData;
				if (oAppCtx.detailData) {
					rowData = oAppCtx.detailData.materialDetailRowData;
				}

				for (var i = 0; i < rowData.length; i++) {
					sUomNxt = rowData[i].UoM;
					if (sUomPrev === "") {
						sUomPrev = sUomNxt;
					} else if (sUomPrev !== sUomNxt) {
						sUomPrev = "M";
					}
				}

				if (sUomPrev === "M") {
					var confirmationMessage = oBundle.getText("UnitOfMeasureConfirmationMessage");
					var actionButtontext = oBundle.getText("UnitOfMeasureConfirmationActionButton");

					sap.m.MessageBox.confirm(
						confirmationMessage, {
							actions: [actionButtontext, sap.m.MessageBox.Action.CANCEL],
							onClose: function (sAction) {
								if (sAction !== "CANCEL") {
									that._fnOnPressOK();
								}
							}
						}
					);
				} else {
					that._fnOnPressOK();
				}
			} else if (selKey === "forecast") {
				that.onForecastDataPressed();

			} else {
				that._fnOnPressOK();
			}
		},

		_fnOnPressOK: function () {

			var materialTableModel = this.detailTable.getModel();

			var listId = sap.ui.getCore().byId("listId");

			var selKey = listId.getSelectedKey();

			var quantityValue = parseFloat(sap.ui.getCore().byId("quantity").getValue());

			var oBundle = this.getView().getModel("i18n").getResourceBundle();

			var oQty = sap.ui.getCore().byId("quantity");
			if (oQty.getVisible() === true) {
				if (isNaN(quantityValue)) {
					sap.ui.getCore().byId("quantity").setValueState(sap.ui.core.ValueState.Error);
					sap.ui.getCore().byId("quantity").setValueStateText(oBundle.getText("ErrorMessageForInvalidValueFormat"));
					return;
				} else {
					sap.ui.getCore().byId("quantity").setValueState(sap.ui.core.ValueState.None);
				}
			}

			listId = sap.ui.getCore().byId("listId");

			if (quantityErrorFlag) {

				sap.ui.getCore().byId("quantity").setValueState(sap.ui.core.ValueState.Error);
				return;
			}

			var arrMaterial = materialTableModel.getData().rows;

			listId.setSelectedKey(null);
			var valHelp = sap.ui.getCore().byId("valuehelp1");

			valHelp.setVisible(false);
			valHelp.destroyTokens();
			valHelp.setVisible(false);

			var rowIdx = that.selectedRefrenceMatRowIndex;

			var periodTokens = sap.ui.getCore().byId("periodsInput").getTokens();

			for (var row = 0; row < arrMaterial.length; row++) {

				for (var period in periodTokens) {

					var arrMatData = [];
					var version, ReqType, reqPlan, reqSeg, verActive;

					var arrMatID = materialTableModel.getProperty("/rows/" + row + "/MaterialID");

					arrMatData = arrMatID.split(" (");
					var arrDataKeys = arrMatData[1].split(" / "); //change

					var matID = arrMatData[0].trim();

					var plant = arrDataKeys[0].trim();
					var mrpArea = arrDataKeys[1].trim();
					version = arrDataKeys[2].trim();
					ReqType = arrDataKeys[3].split(")")[0].trim();
					reqPlan = materialTableModel.getProperty("/rows/" + row + "/ReqPlan");
					reqSeg = materialTableModel.getProperty("/rows/" + row + "/ReqSeg");
					verActive = materialTableModel.getProperty("/rows/" + row + "/VersionActive");

					var periodValue = periodTokens[period].getKey();
					var property = "/rows/" + row + "/" + periodValue;

					if (selKey === "ref") {
						var refProperty = "/rows/" + rowIdx + "/" + periodValue;
						var toQty = materialTableModel.getProperty(refProperty);
						quantityValue = toQty;
						materialTableModel.setProperty(property, quantityValue);

					} else if (selKey === "forecast") {

						var forecastProperty = "/rows/" + row + "/" + periodValue;
						var forecastQuantityValue = this.oMaterialForecastModel.getProperty(forecastProperty);

						quantityValue = forecastQuantityValue;

						if (quantityValue >= 0) {
							materialTableModel.setProperty(property, quantityValue);
						}
					} else {
						materialTableModel.setProperty(property, quantityValue);
					}

					var reqPeriod = periodValue.substr(4, 4) + periodValue.substr(1, 2);
					var periodType = periodValue.substr(0, 1);
					var sValue;

					if (quantityValue >= 0) {
						sValue = quantityValue.toString();
					}

					var oItems = {};

					if (this.saveHeaderData.length > 0) {
						var found = false;
						for (var i = 0; i < this.saveHeaderData.length; i++) {
							if ((this.saveHeaderData[i].materialNumber === matID)

								&& (this.saveHeaderData[i].plant === plant) && (this.saveHeaderData[i].mrpArea === mrpArea) && (this.saveHeaderData[i].version ===
									version) && (this.saveHeaderData[i].ReqType === ReqType) && (this.saveHeaderData[i].ReqPlan === reqPlan) && (this.saveHeaderData[
									i].ReqSeg === reqSeg) && (this.saveHeaderData[i].PlndIndepRqmtPeriod === reqPeriod) && (this.saveHeaderData[i].Status ===
									verActive)) {
								if (quantityValue) {
									this.saveHeaderData[i].quantityValue = sValue;
								}
								found = true;
								break;
							}
						}
						if (!found) {
							oItems = {
								materialNumber: matID,
								plant: plant,
								mrpArea: mrpArea,
								version: version,
								ReqType: ReqType,
								ReqPlan: reqPlan,
								ReqSeg: reqSeg,
								Status: verActive,
								PeriodType: periodType,
								PlndIndepRqmtPeriod: reqPeriod,
								quantityValue: sValue
							};

							if (quantityValue >= 0) {
								this.saveHeaderData.push(oItems);
							}
						}
					} else {
						oItems = {
							materialNumber: matID,
							plant: plant,
							mrpArea: mrpArea,
							version: version,
							ReqType: ReqType,
							ReqPlan: reqPlan,
							ReqSeg: reqSeg,
							Status: verActive,
							PeriodType: periodType,
							PlndIndepRqmtPeriod: reqPeriod,
							quantityValue: sValue
						};

						if (quantityValue >= 0) {
							this.saveHeaderData.push(oItems);
						}
					}
				}
			}

			//if (this.saveHeaderData.length >= 1) {
				sap.ushell.Container.setDirtyFlag(true);

				var successMessage;

				if (selKey === "forecast") {
					successMessage = oBundle.getText("MassChangeButtonForecastOK");
				} else if (selKey === "ref") {
					successMessage = oBundle.getText("MassChangeButtonReferenceOK");
				} else {
					successMessage = oBundle.getText("MassChangeButtonEnterOk");
				}

				sap.m.MessageToast.show(successMessage, {
					duration: 5000,
					width: "30em"
				});
			//}

			materialTableModel.refresh();
			this._oDialog.close();

		},

		_countval: function (oVal, speed) {
			that = this;
			var oValTmp = oVal;
			var speed_tmp = speed;

			oValTmp++;

			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var savingStatusText = oBundle.getText("savingStatusText");

			that.oLoad.setText(savingStatusText + " " + oValTmp + "%");
			sim = setTimeout(function () {
				that._countval(oValTmp, speed_tmp);
			}, speed_tmp);

			if (bComplete) {
				speed_tmp = 1;
				if (oValTmp === 100) {
					clearTimeout(sim);
					that.oLoad.close();
					if (bSuccess) {
						// var oBundle = this.getView().getModel("i18n").getResourceBundle();
						sap.m.MessageToast.show(oBundle.getText("SaveSuccessMessage"));
						var downloadButton = this.getView().byId("idDownlaod");
						downloadButton.setEnabled(true);
					}
				}
			} else
			if (!bComplete && oValTmp === 95) {
				clearTimeout(sim);
				bExceed = true;

			}

		},

		onPressSave: function () {

			that = this;
			var count;
			sap.ushell.Container.setDirtyFlag(false);

			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var oAppCtx = sap.ui.getCore().AppContext;
			var errorMessageCount = sap.ui.getCore().getMessageManager().getMessageModel().getData().length;
			var negativeErrorMessage = oBundle.getText("ErrorMessageNegativeQuantity");
			var invalidErrorMessage = oBundle.getText("ErrorMessageForInvalidValueFormat");
			var decimalErrorMessage = oBundle.getText("ErrorMessageDecimal");
			var fractionErrorMessage = oBundle.getText("ErrorMessageFraction");
			var expErrorMessage = oBundle.getText("ErrorMessageExpQuantity");

			var invalidQuantityErrorMessages = sap.ui.getCore().getMessageManager().getMessageModel().getData();
			var errorDate;
			var errorFlag;
			var invalidErrorCount = 0, k, warningMessage, arrContext, contextMat;
			if (oAppCtx.invalidDate === true) {
				errorDate = true;
			}
			if (errorMessageCount) {

				for (var qMsg = 0; qMsg < errorMessageCount; qMsg++) {

					if (invalidQuantityErrorMessages[qMsg].message === negativeErrorMessage || invalidQuantityErrorMessages[qMsg].message ===
						invalidErrorMessage || invalidQuantityErrorMessages[qMsg].message === decimalErrorMessage || invalidQuantityErrorMessages[qMsg].message ===
						expErrorMessage || invalidQuantityErrorMessages[
							qMsg]
						.message === fractionErrorMessage) {

						invalidErrorCount++;

						errorFlag = 1;
					}
				}

			}
			// var warningMessage;
			if (errorFlag) {
				if (invalidErrorCount === 1) {
					warningMessage = oBundle.getText("InvalidEntryMessage");
				} else {
					warningMessage = oBundle.getText("InvalidEntryMessageMultiple");
				}

				sap.m.MessageBox.warning(
					warningMessage, {
						actions: [sap.m.MessageBox.Action.OK],
						emphasizedAction: sap.m.MessageBox.Action.OK
					}
				);

				return;
			}
			if (errorDate) {
				warningMessage = oBundle.getText("InvalidEntryMessage");
				sap.m.MessageBox.warning(
					warningMessage, {
						actions: [sap.m.MessageBox.Action.OK]
					}
				);

				return;
			}

			var oModel = this.getOwnerComponent().getModel("pirModel");
			var contextData;
			if (oAppCtx.UploadFlag) {
				contextData = oAppCtx.detailData.materialDetailRowData;

			} else {
				if (oAppCtx.PIRData) {
					contextData = oAppCtx.PIRData.aContexts;
				}
			}

			var materialTableData = [];
			var arrFilterData = oAppCtx.detailData.plantFiltervalue;

			var arrInvalidAOR = [];

			for (var a = 0; a < that.saveHeaderData.length; a++) {
				var found = false;
				var validPlant = false;

				if (arrFilterData) {
					if (arrFilterData.length > 0) {
						for (var y = 0; y < arrFilterData.length; y++) {
							if (arrFilterData[y] === that.saveHeaderData[a].plant) {
								validPlant = true;
							}
						}

						if (validPlant === false) {
							var existRec = false;
							for (var x = 0; x < arrInvalidAOR.length; x++) {
								if (arrInvalidAOR[x] === that.saveHeaderData[a].plant) {
									existRec = true;
									break;
								}
							}

							if (!existRec) {
								arrInvalidAOR.push(that.saveHeaderData[a].plant);
							}
							existRec = false;
						}
					}
				}

				if (that.arrDuplicates) {
					if (that.arrDuplicates.length > 0) {

						for (var b = 0; b < that.arrDuplicates.length; b++) {
							var arrMatRec = that.arrDuplicates[b].split("(");
							var arrMatDet = arrMatRec[1].split("/"); //change
							var sMatId = arrMatRec[0].trim();
							var sPlant = arrMatDet[0].trim();
							var sMrp = arrMatDet[1].trim();
							var sVersion = arrMatDet[2].trim();
							var sRType = arrMatDet[3].split(")")[0].trim();
							var sReqPlan = arrMatDet[4].trim();
							var sReqSeg = arrMatDet[5].trim();

							if (
								(that.saveHeaderData[a].materialNumber === sMatId) &&
								(that.saveHeaderData[a].plant === sPlant) &&
								(that.saveHeaderData[a].mrpArea === sMrp) &&
								(that.saveHeaderData[a].version === sVersion) &&
								(that.saveHeaderData[a].ReqType === sRType) &&
								(that.saveHeaderData[a].ReqPlan === sReqPlan) &&
								(that.saveHeaderData[a].ReqSeg === sReqSeg)
							) {
								found = true;
								break;
							}
						}

						if (!found) {
							if (validPlant) {
								materialTableData.push(that.saveHeaderData[a]);
							}

						}
					} else {
						if (validPlant) {
							materialTableData.push(that.saveHeaderData[a]);
						}
					}

				} else {
					if (validPlant) {
						materialTableData.push(that.saveHeaderData[a]);
					}
				}
			}

			if (!oAppCtx.UploadFlag) {
				materialTableData = that.saveHeaderData;
				sap.ui.getCore().getMessageManager().removeAllMessages();
			}

			if (arrInvalidAOR.length > 0) {
				that.invalidAOR = arrInvalidAOR;

				that.invalidAOR = Array.from(new Set(that.invalidAOR));

				var arrIndex = [];
				var arrMatDetail = [];
				var arrAORs = [];
				for (k = 0; k < that.invalidAOR.length; k++) {
					var aorErrorDetail = {};
					for (var l = 0; l < contextData.length; l++) {
						if (that.invalidAOR[k] === contextData[l].Plant) {
							arrIndex.push(l + 1);
							arrMatDetail.push(contextData[l].MaterialID);
						}
					}
					aorErrorDetail.invalidAORMaterials = arrMatDetail;
					aorErrorDetail.invalidAOR = that.invalidAOR[k];
					arrAORs.push(aorErrorDetail);
					that.invalidAOR[k] = arrAORs;
					arrAORs = [];
					arrMatDetail = [];
					arrIndex = [];
				}

			}

			var batchChanges = [];
			var newMaterialHeader = {};
			var item = [];
			var j, jj, m, mm, msg, aText, errorInvalidFormatMessageAOR;

			var padMatID, newItemEntry;
			var matID, plant,mrpArea,version,ReqType,Status;
			if (oAppCtx.UploadFlag) {
				for (j = 0; j < contextData.length; j++) {
					arrContext = contextData[j].MaterialID.split("(");
					contextMat = decodeURIComponent(decodeURIComponent(arrContext[0].trim()));

					for (k = 0; k < materialTableData.length; k++) {
						newItemEntry = {};
						matID = materialTableData[k].materialNumber;

						plant = materialTableData[k].plant;
						mrpArea = materialTableData[k].mrpArea;
						version = materialTableData[k].version;
						ReqType = materialTableData[k].ReqType;	
						
						var reqPlan = materialTableData[k].ReqPlan;
						var reqSeg = materialTableData[k].ReqSeg;

						if (materialTableData[k].Status === true) {
							Status = "X";
						} else {
							Status = "";
						}
						if (!isNaN(matID)) {
							padMatID = matID.padStart(18, 0);
						}

						if (
							(matID === contextMat || padMatID === contextMat) && (plant === contextData[j].Plant) && (mrpArea === contextData[j].MRPArea) &&
							(version === contextData[
								j].Version) && (ReqType === contextData[j].ReqType) && (reqPlan === contextData[j].ReqPlan) && (reqSeg === contextData[j].ReqSeg)
						) {
							newMaterialHeader.Product = matID;
							newMaterialHeader.Plant = plant;
							newMaterialHeader.MRPArea = mrpArea;
							newMaterialHeader.PlndIndepRqmtType = ReqType;
							newMaterialHeader.PlndIndepRqmtVersion = version;
							newMaterialHeader.RequirementPlan = reqPlan;
							newMaterialHeader.PlndIndepRqmtIsActive = Status;
							newMaterialHeader.RequirementSegment = reqSeg;
							newMaterialHeader.PlndIndepRqmtLastChgdDateTime = "\/Date(1521535228211)\/";

							newItemEntry.Product = newMaterialHeader.Product;
							newItemEntry.Plant = newMaterialHeader.Plant;
							newItemEntry.MRPArea = newMaterialHeader.MRPArea;
							newItemEntry.PlndIndepRqmtType = newMaterialHeader.PlndIndepRqmtType;
							newItemEntry.PlndIndepRqmtVersion = newMaterialHeader.PlndIndepRqmtVersion;
							newItemEntry.RequirementPlan = newMaterialHeader.RequirementPlan;
							newItemEntry.RequirementSegment = newMaterialHeader.RequirementSegment;
							newItemEntry.PlndIndepRqmtPeriod = materialTableData[k].PlndIndepRqmtPeriod;
							newItemEntry.PeriodType = materialTableData[k].PeriodType;
							newItemEntry.PlannedQuantity = materialTableData[k].quantityValue;

							if (newItemEntry.PlannedQuantity === "") {
								newItemEntry.PlannedQuantity = "0";
							}

							newItemEntry.PlndIndepRqmtLastChgdDateTime = "\/Date(1521535228211)\/";

							item.push(newItemEntry);
						}
					}
					if (item.length > 0) {
						newMaterialHeader.to_PlndIndepRqmtItem = item;
						batchChanges.push(oModel.createBatchOperation("PlannedIndepRqmt", "POST", newMaterialHeader));
						item = [];
						newMaterialHeader = {};
					}
				}
			} else {

				for (j = 0; j < contextData.length; j++) {

					if(contextData[j].sDeepPath){
						arrContext = contextData[j].sDeepPath.split("'");
					}else{
						arrContext = contextData[j].sPath.split("'");
					}
					contextMat = decodeURIComponent(decodeURIComponent(arrContext[1].trim()));

					if (!isNaN(contextMat)){
						contextMat = contextMat.padStart(18, "0");
					}

					contextMat = decodeURIComponent(decodeURIComponent(contextMat));

					for (k = 0; k < materialTableData.length; k++) {
						newItemEntry = {};
						matID = materialTableData[k].materialNumber;

						if (!isNaN(matID)){
							padMatID = matID.padStart(18, 0);
						}

						plant = materialTableData[k].plant;
						mrpArea = encodeURIComponent(materialTableData[k].mrpArea); //change
						version = materialTableData[k].version;
						ReqType = materialTableData[k].ReqType;

						var ReqPlan = encodeURIComponent(materialTableData[k].ReqPlan);
						var ReqSeg = materialTableData[k].ReqSeg;

						if (materialTableData[k].Status === true) {
							Status = "X";
						} else {
							Status = "";
						}
						var materialSave, plantSave, mrpAreaSave, versionSave, reqTypeSave, reqPlansave, reqSegSave;

						materialSave = contextMat;
						plantSave = arrContext[3];
						mrpAreaSave = arrContext[5];
						versionSave = arrContext[9];
						reqTypeSave = arrContext[7];
						reqPlansave = arrContext[11];
						reqSegSave = arrContext[13];

						if (oAppCtx.CreateFlag) {

							versionSave = oAppCtx.PIRData.version;
							reqTypeSave = oAppCtx.PIRData.reqType;
							reqPlansave = oAppCtx.PIRData.reqPlan;
							reqSegSave = oAppCtx.PIRData.reqSeg;
						}

						if (!isNaN(version)){
							version = version.padStart(2, "0");
						}

						if (
							(matID === materialSave || padMatID === materialSave) && (plant === plantSave) && (mrpArea === mrpAreaSave) && (version ===
								versionSave) && (ReqType ===
								reqTypeSave) && (ReqPlan === reqPlansave) && (ReqSeg === reqSegSave)) {
							newMaterialHeader.Product = matID;
							newMaterialHeader.Plant = plantSave;
							newMaterialHeader.MRPArea = decodeURIComponent(mrpAreaSave); //change
							newMaterialHeader.PlndIndepRqmtType = reqTypeSave;
							newMaterialHeader.PlndIndepRqmtVersion = versionSave;
							newMaterialHeader.RequirementPlan = decodeURIComponent(reqPlansave);
							newMaterialHeader.PlndIndepRqmtIsActive = Status;
							newMaterialHeader.RequirementSegment = reqSegSave;
							newMaterialHeader.PlndIndepRqmtLastChgdDateTime = "\/Date(1521535228211)\/";

							newItemEntry.Product = newMaterialHeader.Product;
							newItemEntry.Plant = newMaterialHeader.Plant;
							newItemEntry.MRPArea = newMaterialHeader.MRPArea;
							newItemEntry.PlndIndepRqmtType = newMaterialHeader.PlndIndepRqmtType;
							newItemEntry.PlndIndepRqmtVersion = newMaterialHeader.PlndIndepRqmtVersion;
							newItemEntry.RequirementPlan = newMaterialHeader.RequirementPlan;
							newItemEntry.RequirementSegment = newMaterialHeader.RequirementSegment;
							newItemEntry.PlndIndepRqmtPeriod = materialTableData[k].PlndIndepRqmtPeriod;
							newItemEntry.PeriodType = materialTableData[k].PeriodType;
							newItemEntry.PlannedQuantity = materialTableData[k].quantityValue;

							if (newItemEntry.PlannedQuantity === "") {
								newItemEntry.PlannedQuantity = "0";
							}

							newItemEntry.PlndIndepRqmtLastChgdDateTime = "\/Date(1521535228211)\/";

							item.push(newItemEntry);
						}
					}
					if (item.length > 0) {
						newMaterialHeader.to_PlndIndepRqmtItem = item;
						batchChanges.push(oModel.createBatchOperation("PlannedIndepRqmt", "POST", newMaterialHeader));
						item = [];
						newMaterialHeader = {};
					}
				}
			}

			if (batchChanges.length > 0) {

				that.materialTableData = materialTableData;

				that.oLoad.open();
				count = 0;
				var speed = 200;
				bComplete = false;
				bExceed = false;
				bSuccess = false;
				that._countval(count, speed);
				this.detailTable.setBusy(true);

				if (that.arrDuplicates) {
					if (that.arrDuplicates.length > 0) {
						for (m = 0; m < that.arrDuplicates.length; m++) {
							var errorInvalidFormatMessage = new sap.ui.core.message.Message({
								id: m,
								type: sap.ui.core.MessageType.Error,
								message: that.arrDuplicates[m] + " : " + " Entry exists more than once in the list.",
								description: that.arrDuplicates[m] + " : " + " Entry exists more than once in the list."
							});
							sap.ui.getCore().getMessageManager().addMessages(errorInvalidFormatMessage);
						}

						that._fnErrorButton();
						that.arrDuplicates = [];
					}
				}

				if (that.invalidAOR) {
					if (that.invalidAOR.length > 0) {
						for ( mm = 0; mm < that.invalidAOR.length; mm++) {

							 msg = "Plant " + that.invalidAOR[mm][0].invalidAOR + " is not under your area of responsibility";
							 aText = "";

							for ( jj = 0; jj < that.invalidAOR[mm][0].invalidAORMaterials.length; jj++) {
								aText = aText + that.invalidAOR[mm][0].invalidAORMaterials[jj] + "\n";
							}

							 errorInvalidFormatMessageAOR = new sap.ui.core.message.Message({
								id: that.invalidAOR[mm][0].invalidAOR,
								type: sap.ui.core.MessageType.Error,
								message: msg,
								description: aText
							});

							sap.ui.getCore().getMessageManager().addMessages(errorInvalidFormatMessageAOR);

						}

						that._fnErrorButton();
						that.invalidAOR = [];
					}
				}

				var ic, jc, tArr, chunk = 250;
				for (ic = 0, jc = batchChanges.length; ic < jc; ic += chunk) {
					tArr = batchChanges.slice(ic, ic + chunk);

					oModel.addBatchChangeOperations(tArr);

					oModel.submitBatch(function (oData) {
						that.oLoad.close();
						if(sap.ui.getCore().byId(idGridTable)){
							sap.ui.getCore().byId(idGridTable).setBusy(false);
						}
						
						clearTimeout(sim);
						 //An error occurred
						 if (oData.__batchResponses[0].response) {
						 	bComplete = true;
						 	
							try {
								var errorsJson = JSON.parse(oData.__batchResponses[0].response.body);
								
								var allErrorMessages = errorsJson.error.innererror.errordetails.map( function(errordetail){
									return errordetail.message;
								});
								//remove dublicat error messages - the same message can appear several times as it will be created for each PIR
								var uniqueErrorMessages = [];
								allErrorMessages.forEach( function(element) {
								    if (!uniqueErrorMessages.includes(element)) {
								        uniqueErrorMessages.push(element);
								    }
								});
								//show errors in the MessageManager
								uniqueErrorMessages.forEach(function(allErrorMessage, index, array){
										var errorMessage = new sap.ui.core.message.Message({
														id: index,
														type: sap.ui.core.MessageType.Error,
														message: allErrorMessage,
														description: allErrorMessage
													});
										sap.ui.getCore().getMessageManager().addMessages(errorMessage);
									});
								
								sap.m.MessageToast.show(oBundle.getText("NotAllPIRSSaved"));
								
								that._fnErrorButton();
							}catch(e) {
								var savingStatusText = oBundle.getText("savingStatusText");
								that.oLoad.setText(savingStatusText);

								var sMsg = oBundle.getText("PIRNotSavedText");
								sap.m.MessageBox.success(
									sMsg, {
										icon: sap.m.MessageBox.Icon.ERROR,
										title: oBundle.getText("ErrorTitle"),
										actions: [sap.m.MessageBox.Action.OK],
										onClose: function (oAction) {
											that.detailTable.setBusy(false);
										}
									}
								);
							}

						} else if (oData.__batchResponses[0].__changeResponses) {
							var arrBackEndErrorProduct = [];
							var arrSuccessMaterial = [];

							var respData = oData.__batchResponses[0];
							var arrResp = respData.__changeResponses;

							for (var p = 0; p < arrResp.length; p++) {
								var rec = arrResp[p].headers;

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

								try {
							        var oSapMessageJson = JSON.parse(rec['sap-message']);
							    } catch (e) {
							    	oSapMessageJson = {};
							    }
								if (oSapMessageJson) {
									if (oSapMessageJson.severity === "error") {
										arrBackEndErrorProduct.push(item);

										var errMsg = oSapMessageJson.message;
										errMsg = errMsg.replace(/&|_/g, " ");

										var matDet = item.Product + " ( " + item.Plant + " / " + item.MRPArea + " / " + item.PlndIndepRqmtVersion + " / " + item
											.PlndIndepRqmtType +
											" )";
										errMsg = matDet + " " + errMsg;
										var loginLanguage = sap.ui.getCore().getConfiguration().getLanguage().toUpperCase();
										
										if (loginLanguage !== 'EN') {
											errMsg = decodeURIComponent(JSON.parse('"' + errMsg.replace(/\"/g, '\\"') + '"'));
										}

										var errorBackendErr = new sap.ui.core.message.Message({
											//id: errIdx,
											type: sap.ui.core.MessageType.Error,
											message: errMsg,
											description: errMsg
										});

										sap.ui.getCore().getMessageManager().addMessages(errorBackendErr);

										that._fnErrorButton();
									}
									
								}
							}

							that.arrBackEndErrorProduct = arrBackEndErrorProduct;

							var errCount = sap.ui.getCore().getMessageManager().getMessageModel().getData().length;
							var msgBut =
								"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--ErrorMessageButton";
							var oMsgBut = sap.ui.getCore().byId(msgBut);
							if (oMsgBut) {
								oMsgBut.setText(errCount);
							}

							if (arrBackEndErrorProduct.length > 0) {
								for (var jk = 0; jk < that.materialTableData.length; jk++) {
									var bFound = false;
									// var sMaterial = {};

									for (var kk = 0; kk < arrBackEndErrorProduct.length; kk++) {
										if (
											(that.materialTableData[jk].materialNumber === arrBackEndErrorProduct[kk].Product) && (that.materialTableData[jk].plant ===
												arrBackEndErrorProduct[kk].Plant) && (that.materialTableData[jk].mrpArea === arrBackEndErrorProduct[kk].MRPArea) &&
											(that.materialTableData[jk].version === arrBackEndErrorProduct[kk].PlndIndepRqmtVersion) &&
											(that.materialTableData[jk].ReqType === arrBackEndErrorProduct[kk].PlndIndepRqmtType) &&
											(that.materialTableData[jk].ReqPlan === arrBackEndErrorProduct[kk].RequirementPlan) &&
											(that.materialTableData[jk].ReqSeg === arrBackEndErrorProduct[kk].RequirementSegment)

										) {
											bFound = true;

											break;
										}
									}

									if (!bFound) {

										if (!that.arrSuccessMaterial.length) {
											that.arrSuccessMaterial.push(that.materialTableData[jk]);
										} else {
											var materialFound = 0;
											for (var mat = 0; mat < that.arrSuccessMaterial.length; mat++) {
												if (that.arrSuccessMaterial[mat].materialNumber === that.materialTableData[jk].materialNumber &&
													that.arrSuccessMaterial[mat].plant === that.materialTableData[jk].plant &&
													that.arrSuccessMaterial[mat].mrpArea === that.materialTableData[jk].mrpArea &&
													that.arrSuccessMaterial[mat].version === that.materialTableData[jk].version &&
													that.arrSuccessMaterial[mat].ReqType === that.materialTableData[jk].ReqType &&
													that.arrSuccessMaterial[mat].ReqPlan === that.materialTableData[jk].ReqPlan &&
													that.arrSuccessMaterial[mat].ReqSeg === that.materialTableData[jk].ReqSeg
												) {
													materialFound = 1;
												}
											}
											if (!materialFound) {
												that.arrSuccessMaterial.push(that.materialTableData[jk]);
											}
										}
									}
								}
							} else {

								for (jj = 0; jj < that.materialTableData.length; jj++) {

									if (!that.arrSuccessMaterial.length) {
										that.arrSuccessMaterial.push(that.materialTableData[jj]);
									} else {
										var matFound = 0;
										for (var matSuccess = 0; matSuccess < that.arrSuccessMaterial.length; matSuccess++) {
											if (that.arrSuccessMaterial[matSuccess].materialNumber === that.materialTableData[jj].materialNumber &&
												that.arrSuccessMaterial[matSuccess].plant === that.materialTableData[jj].plant &&
												that.arrSuccessMaterial[matSuccess].mrpArea === that.materialTableData[jj].mrpArea &&
												that.arrSuccessMaterial[matSuccess].version === that.materialTableData[jj].version &&
												that.arrSuccessMaterial[matSuccess].ReqType === that.materialTableData[jj].ReqType &&
												that.arrSuccessMaterial[matSuccess].ReqPlan === that.materialTableData[jj].ReqPlan &&
												that.arrSuccessMaterial[matSuccess].ReqSeg === that.materialTableData[jj].ReqSeg
											) {
												matFound = 1;
											}
										}
										if (!matFound) {
											that.arrSuccessMaterial.push(that.materialTableData[jj]);
										}
									}
								}
							}

							if (arrSuccessMaterial.length > 0) {
								that.arrSuccessMaterial = Array.from(new Set(arrSuccessMaterial));
							}

							if (!that.errMaterials) {

								if (that.arrDuplicates.length || that.invalidAOR.length || that.arrBackEndErrorProduct.length) {
									that.errMaterials = 1;
								}
							}

							if (oAppCtx.UploadFlag) {
								oAppCtx.back = true;
								oAppCtx.materialPassed = that.arrSuccessMaterial;
								oAppCtx.isErrMaterials = that.errMaterials;
							}

							batchChanges = [];

							that.saveHeaderData = [];
							that.detailTable.setBusy(false);
							bComplete = true;
							bSuccess = true;

							sap.ushell.Container.setDirtyFlag(false);

							sap.ui.getCore().byId("backBtn").setEnabled(true);
							if (that.errMaterials !== 1) {
								var downloadButton = that.getView().byId("idDownlaod");
								downloadButton.setEnabled(true);

								if(oSapMessageJson.severity === "error"){
									sap.m.MessageToast.show(oBundle.getText("NotAllPIRSSaved"));
								}else{
									sap.m.MessageToast.show(oBundle.getText("SaveSuccessMessage"));
								}
							}
						}
					}, function (err) {

						var pirNotSavedMessage = oBundle.getText("PIRNotSavedText");
						sap.m.MessageBox.error(
							pirNotSavedMessage, {
								actions: sap.m.MessageBox.Action.CLOSE,
								onClose: function (oAction) {
									var oValTmp;
									oValTmp = 100;

									that.detailTable.setBusy(false);

									var savingStatusText = oBundle.getText("savingStatusText");

									that.oLoad.setText(savingStatusText + " " + oValTmp + "%");

									clearTimeout(sim);
									that.oLoad.close();
								}
							}
						);

					});
				}
				oModel.refresh();

				if (sap.ui.getCore().byId("periodsInput")) {
					sap.ui.getCore().byId("periodsInput").destroyTokens();
				}

			} else {
				sap.ushell.Container.setDirtyFlag(false);
				sap.ui.getCore().byId("backBtn").setEnabled(true);
				that.saveHeaderData = [];

				that.oLoad.open();

				var savingStatusText = oBundle.getText("savingStatusText");

				that.oLoad.setText(savingStatusText);
				that._countval(1, 10);

				bComplete = false;
				bSuccess = false;

				setTimeout(function () {
					clearTimeout(sim);
					that.oLoad.close();
				}, 1000);

				if (that.arrDuplicates.length === 0 && that.invalidAOR.length === 0) {
					var infoMessage = oBundle.getText("NoDataChangedMessage");
					sap.m.MessageBox.information(
						infoMessage, {
							actions: sap.m.MessageBox.Action.CLOSE
						}
					);
				} else {

					if (!that.errMaterials) {

						if (that.arrDuplicates.length || that.invalidAOR.length || that.arrBackEndErrorProduct.length) {
							that.errMaterials = 1;
						}
					}

					if (oAppCtx.UploadFlag) {
						oAppCtx.back = true;
						oAppCtx.materialPassed = that.arrSuccessMaterial;
						oAppCtx.isErrMaterials = that.errMaterials;
					}
				}

				if (that.arrDuplicates) {
					if (that.arrDuplicates.length > 0) {
						var duplicateEntryMessage = oBundle.getText("DuplicateEntryMessage");

						for (m = 0; m < that.arrDuplicates.length; m++) {
								errorInvalidFormatMessage = new sap.ui.core.message.Message({
								id: m,
								type: sap.ui.core.MessageType.Error,
								message: that.arrDuplicates[m] + " : " + duplicateEntryMessage,
								description: that.arrDuplicates[m] + " : " + duplicateEntryMessage
							});

							sap.ui.getCore().getMessageManager().addMessages(errorInvalidFormatMessage);
						}

						that._fnErrorButton();
						that.arrDuplicates = [];
						that._fnErrorButton();

					}
				}

				if (that.invalidAOR) {
					if (that.invalidAOR.length > 0) {
						var plantMissingMessage = oBundle.getText("PlantMissingMessage");
						sap.m.MessageToast.show(oBundle.getText("PIRNotSavedText"));

						for ( mm = 0; mm < that.invalidAOR.length; mm++) {

							msg = that.invalidAOR[mm][0].invalidAOR + " : " + plantMissingMessage;
							aText = "";

							for (jj = 0; jj < that.invalidAOR[mm][0].invalidAORMaterials.length; jj++) {
								aText = aText + that.invalidAOR[mm][0].invalidAORMaterials[jj] + "\n";
							}

								errorInvalidFormatMessageAOR = new sap.ui.core.message.Message({
								id: that.invalidAOR[mm][0].invalidAOR,
								type: sap.ui.core.MessageType.Error,
								message: msg,
								description: aText
							});
							sap.ui.getCore().getMessageManager().addMessages(errorInvalidFormatMessageAOR);
						}

						that._fnErrorButton();
						that.invalidAOR = [];
					}
				}

			}
		},

		_fnErrorButton: function () {
			var errorMessageButtonId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--ErrorMessageButton";
			var errorMessageButton = sap.ui.getCore().byId(errorMessageButtonId);
			if (errorMessageButton) {
				var errorMessageCountTmp = sap.ui.getCore().getMessageManager().getMessageModel().getData().length;

				if (errorMessageCountTmp) {
					errorMessageButton.setText(errorMessageCountTmp);
					errorMessageButton.setVisible(true);
				}
				errorMessageButton.attachBrowserEvent("mouseenter", function (oEvt) {
					if (!intExec) {
						errorMessageButton.firePress();
						errorMessageButton.firePress();
					}
				});

				errorMessageButton.attachBrowserEvent("mouseleave", function (oEvt) {
					if (!intExec) {
						errorMessageButton.detachBrowserEvent("mouseenter");
						intExec = true;
					}
				});
			}
		},

		onSelAll: function (oEvent) {
			var list1 = sap.ui.getCore().byId("periodList");
			list1.setSelectedItems(list1.getItems());
		},

		onReset: function (oEvent) {
			var list1 = sap.ui.getCore().byId("periodList");
			list1.clearSelection();
		},

		onMassCancel: function () {
			if (sap.ui.getCore().byId("periodsInput")) {
				sap.ui.getCore().byId("periodsInput").destroyTokens();
			}

			var listId = sap.ui.getCore().byId("listId");
			listId.setSelectedKey(null);

			var valHelp = sap.ui.getCore().byId("valuehelp1");
			valHelp.destroyTokens();
			valHelp.setVisible(false);

			sap.ui.getCore().byId("periodsInput").updateInputField("");
			sap.ui.getCore().byId("periodsInput").setValueState(sap.ui.core.ValueState.None);
			sap.ui.getCore().byId("valuehelp1").setValueState(sap.ui.core.ValueState.None);
			sap.ui.getCore().byId("listId").setValueState(sap.ui.core.ValueState.None);

			sap.ui.getCore().byId("quantity").setValueState(sap.ui.core.ValueState.None);
			sap.ui.getCore().byId("quantity").setValueStateText(" ");

			this._oDialog.close();
		},

		handleValueHelp: function (oEvent) {
			var sInputValue = oEvent.getSource().getValue();
			this.inputId = oEvent.getSource().getId();
			var oAppCtx = sap.ui.getCore().AppContext;
			var periodlList;

			var oBundle = this.getView().getModel("i18n").getResourceBundle();
			var periodSelectionButtonText = oBundle.getText("PeriodSelectionButtonText");

			if (oAppCtx.detailData) {
				periodlList = oAppCtx.detailData.materialDetailPeriodList;
			}

			if (!this._valueHelpDialog) {
				this._valueHelpDialog = sap.ui.xmlfragment(
					"zns.zf_ftp.pir_upload_program.ext.fragment.PeriodSelection",
					this
				);

				var bMultiSelect = !!oEvent.getSource().data("multi");
				this._valueHelpDialog.setMultiSelect(bMultiSelect);

				var oSelectButton = sap.ui.getCore().byId("periodListTable-ok");
				oSelectButton.setType(sap.m.ButtonType.Emphasized);
				oSelectButton.setText(periodSelectionButtonText);

				this.getView().addDependent(this._valueHelpDialog);
			}

			var periodList = sap.ui.getCore().byId("periodListTable");
			periodList.setModel(periodlList);

			this._valueHelpDialog.getBinding("items").filter([new Filter(
				"PeriodKey",
				sap.ui.model.FilterOperator.Contains, sInputValue.trim()
			)]);

			this._valueHelpDialog.open(sInputValue);
		},

		handleSearch: function (oEvent) {
			var sValue = oEvent.getParameter("value");
			var oFilter = new Filter("PeriodKey", sap.ui.model.FilterOperator.Contains, sValue);
			var oBinding = oEvent.getSource().getBinding("items");
			oBinding.filter([oFilter]);
		},

		handleClose: function (oEvent) {
			var aContexts = oEvent.getParameter("selectedContexts");
			var token = [];

			sap.ui.getCore().byId("periodsInput").updateInputField("");
			sap.ui.getCore().byId("periodsInput").setValueState(sap.ui.core.ValueState.None);

			if (aContexts && aContexts.length) {
				var productInput = sap.ui.getCore().byId(this.inputId);
				for (var i = 0; i < aContexts.length; i++) {
					token.push(new sap.m.Token({
						key: aContexts[i].getObject().PeriodKey,
						text: aContexts[i].getObject().PeriodKey
					}));
					productInput.setTokens(token);
				}
			}
			oEvent.getSource().getBinding("items").filter([]);
		},

		handleValueHelpReferenceMaterial: function (oEvent) {
			this.inputId1 = oEvent.getSource().getId();
			if (!this.oValueHelpReferenceMaterial) {
				Fragment.load({
					name: "zns.zf_ftp.pir_upload_program.ext.fragment.ReferenceMaterialSelection",
					controller: this
				}).then(function (oValueHelpDialog) {
					this.oValueHelpReferenceMaterial = oValueHelpDialog;
					this.getView().addDependent(this.oValueHelpReferenceMaterial);
					this.configValueHelpReferenceMaterial(oEvent);
					this.oValueHelpReferenceMaterial.open();
				}.bind(this));

			} else {
				this.configValueHelpReferenceMaterial(oEvent);
				this.oValueHelpReferenceMaterial.open();
			}
		},

		configValueHelpReferenceMaterial: function (oEvent) {
			var oModel = new sap.ui.model.json.JSONModel();

			var oAppCtx = sap.ui.getCore().AppContext;
			var rowData;
			var valueHelpReferenceMaterialData = [];

			if (oAppCtx.detailData) {
				rowData = oAppCtx.detailData.materialDetailRowData;
			}

			if (rowData.length > 0) {
				for (var i = 0; i < rowData.length; i++) {
					var rowJson = {};

					var arrMatRec = rowData[i].MaterialID.split("(");
					var arrMatDet = arrMatRec[1].split("/"); //change
					var sMatId = arrMatRec[0].trim();
					var sPlant = arrMatDet[0].trim();
					var sMrp = arrMatDet[1].trim();
					var sVersion = arrMatDet[2].trim();
					var sRType = arrMatDet[3].split(")")[0].trim();

					var sVerActive = rowData[i].VersionActive;
					if (sVerActive === true) {
						sVerActive = "Yes";
					} else {
						sVerActive = "No";
					}
					var sReqPlan = rowData[i].ReqPlan;
					var sReqSeg = rowData[i].ReqSeg;

					rowJson.Material = sMatId;
					rowJson.Plant = sPlant;
					rowJson.MRP = sMrp;
					rowJson.Version = sVersion;
					rowJson.RType = sRType;
					rowJson.VerActive = sVerActive;
					rowJson.ReqPlan = sReqPlan;
					rowJson.ReqSeg = sReqSeg;

					valueHelpReferenceMaterialData.push(rowJson);
				}
			}

			oModel.setData(valueHelpReferenceMaterialData);
			this.oValueHelpReferenceMaterial.setModel(oModel);
		},

		handleSearchReferenceMaterial: function (oEvent) {
			var sValue = oEvent.getParameter("value");
			var oMaterialFilter = new Filter("Material", sap.ui.model.FilterOperator.Contains, sValue);
			var oVersionFilter = new Filter("Version", sap.ui.model.FilterOperator.Contains, sValue);
			var filterArray = new Filter({
				filters: [
					oMaterialFilter, oVersionFilter
				],
				and: false
			});
			var oBinding = oEvent.getSource().getBinding("items");
			oBinding.filter(filterArray);
		},

		handleCloseReferenceMaterial: function (oEvent) {
			var aContexts = oEvent.getParameter("selectedContexts");
			var token = [], i;
			if (oEvent.getParameter("selectedItem") !== undefined) {
				var selectedItemId = oEvent.getParameter("selectedItem").getId();
				for (i = 0; i < oEvent.getSource().getItems().length; i++) {
					if (selectedItemId === oEvent.getSource().getItems()[i].getId()) {
						that.selectedRefrenceMatRowIndex = i;
					}
				}
			}

			sap.ui.getCore().byId("valuehelp1").updateInputField("");
			sap.ui.getCore().byId("valuehelp1").setValueState(sap.ui.core.ValueState.None);

			if (aContexts && aContexts.length) {
				var productInput = sap.ui.getCore().byId(this.inputId1);
				for ( i = 0; i < aContexts.length; i++) {
					token.push(new sap.m.Token({
						key: aContexts[i].getObject().Material,
						text: aContexts[i].getObject().Material
					}));
					productInput.setTokens(token);
				}
			}
			oEvent.getSource().getBinding("items").filter([]);
		}

	});
});
