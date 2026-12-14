/*
 * Copyright (C) 2009-2024 SAP SE or an SAP affiliate company. All rights reserved.
 */
var editMode;
var initExec;
var that;

sap.ui.controller("zns.zf_ftp.pir_upload_program.ext.controller.ObjectPageExt", {
	onInit: function () {
		that = this;
		editMode = false;
		initExec = false;
 
		var stateModel = this.getOwnerComponent().getModel("stateModel");
		stateModel.setData({
				changeMode: false
			});

		var oObjectPageController = this;

		var i18nModel = new sap.ui.model.resource.ResourceModel({
			bundleName: "zns.zf_ftp.pir_upload_program.i18n.i18n"
		});
		this.getView().setModel(i18nModel, "i18n");


			
		var oMessageManager;

		var oView = this.getView();

		// set message model
		oMessageManager = sap.ui.getCore().getMessageManager();
		oView.setModel(oMessageManager.getMessageModel(), "message");

		// or just do it for the whole view
		var switchExist = sap.ui.getCore().byId("switchBtn");
		if (switchExist) {
			switchExist.destroy(true);
		}

		oObjectPageController.extensionAPI.attachPageDataLoaded(function () {

			oObjectPageController.onDefinitionOPLoad(oObjectPageController);
		});
	},

	fnPir: function (oObjectPageController) {

		var oAppCtx = sap.ui.getCore().AppContext;
		
		var oBundle = this.getView().getModel("i18n").getResourceBundle();
		var editId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--edit";
		var oEditBut = sap.ui.getCore().byId(editId);
		oEditBut.setVisible(false);
		this.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
		var fFooterId =
			"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--template::ObjectPage::FooterToolbar";
		var oFooter = sap.ui.getCore().byId(fFooterId);
		oFooter.setVisible(false);

		if (!oAppCtx.executed){
			oAppCtx.executed = true;

			var actionButId ="zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--action::EditBtn";

			var oActionBut = sap.ui.getCore().byId(actionButId);
			oActionBut.setType(sap.m.ButtonType.Emphasized);
			var errorMessageButttonToolTip = oBundle.getText("ActionPlannedIndepRqmtHeader1");
			oActionBut.setTooltip(errorMessageButttonToolTip);
			oActionBut.setVisible(true);
			
			var fSaveId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--SaveBtn";
			var oSaveBut = sap.ui.getCore().byId(fSaveId);
			oSaveBut.setVisible(true);

			var fCancelId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--CancelBtn";
			var oCancelBut = sap.ui.getCore().byId(fCancelId);
			oCancelBut.setVisible(true);

			if (!initExec) {
				initExec = true;
			}
		}
	},

	onPressEditBut: function () {
		this.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);

		var oAppCtx = sap.ui.getCore().AppContext;
		var pirViewId;

		if (oAppCtx.PIRData) {
			pirViewId = oAppCtx.PIRData.pIRId;
		}

		var oEditBut = sap.ui.getCore().byId(pirViewId + "--editButton");
		oEditBut.firePress();

		var fSaveId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--save";
		var oSave = sap.ui.getCore().byId(fSaveId);
		oSave.setVisible(false);

		var fCancelId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--cancel";
		var oCancelBut = sap.ui.getCore().byId(fCancelId);
		oCancelBut.setVisible(false);

		var fFooterId =
			"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--template::ObjectPage::FooterToolbar";
		var oFooter = sap.ui.getCore().byId(fFooterId);
		oFooter.setVisible(true);

		var actionButId =
			"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--action::EditBtn";
		var oActionBut = sap.ui.getCore().byId(actionButId);
		oActionBut.setVisible(false);

		var oBundle = this.getView().getModel("i18n").getResourceBundle();
		var group = sap.ui.getCore().byId(
			"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::GroupElement"
		);
		var switchExist = sap.ui.getCore().byId("switchBtn");
		if (switchExist) {
			switchExist.destroy(true);
		}
		var arr = group.getElements();
		var x = arr[0];
		if (arr.length > 1) {
			x = arr[1];
		}
		var state = x.getValue();
		if (state === oBundle.getText("Yes") || state === "X") {
			state = true;
		} else {
			state = false;
		}

		var that = this;
		var oSwitch = new sap.m.Switch({
			id: "switchBtn",
			state: state,
			customTextOn: oBundle.getText("Yes"),
			customTextOff: oBundle.getText("No"),
			enabled: true,
			change: function (oEvent) {
				that.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", true);
			}
		});

		if (arr.length > 1) {
			group.removeField(arr[0]);
			group.removeField(arr[1]);
		} else {
			group.removeField(arr[0]);
		}

		group.addField(oSwitch);
		var statusField = sap.ui.getCore().byId("zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::Field");
		var statusTxt = statusField.getInnerControls()[0];
		
		statusTxt.setVisible(false);

		if (arr.length > 1) {
			group.addField(arr[1]);
		} else {
			group.addField(arr[0]);
		}

	},

	onPressSaveBut: function () {
		var oAppCtx = sap.ui.getCore().AppContext;
		var pirViewId;

		if (oAppCtx.PIRData) {
			pirViewId = oAppCtx.PIRData.pIRId;
		}
		var oEditBut = sap.ui.getCore().byId(pirViewId + "--saveButton");
		oEditBut.firePress();
		this.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);

	},

	onPressCancelBut: function () {
		var oAppCtx = sap.ui.getCore().AppContext;
		var pirViewId;

		if (oAppCtx.PIRData) {
			pirViewId = oAppCtx.PIRData.pIRId;
		}
		var oEditBut = sap.ui.getCore().byId(pirViewId + "--cancelButton");
		oEditBut.firePress();
		this.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
	},
	onDefinitionOPLoad: function (oObjectPageController) {
		

		var oBundle = this.getView().getModel("i18n").getResourceBundle();

		var objectPageId = oObjectPageController.getView().getId();

		var overviewObjectPageId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt";

		var editPirObjectPageId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj";

		if (objectPageId === overviewObjectPageId) {

			var periodId, periodvalue, periodKey;

			periodId = objectPageId + "--header::headerEditable::com.sap.vocabularies.UI.v1.FieldGroup::Header_Period::PeriodTypeText::Field";

			periodvalue = sap.ui.getCore().byId(periodId);

			if (periodvalue) {
				periodKey = periodvalue.getValue();
			}

			var lastweekId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Accuracy::DmndFcstAccuracyLastWeekPct::GroupElement";

			var lastweekValue = sap.ui.getCore().byId(lastweekId);

			if (lastweekValue) {

				if (periodKey === "Monthly") {
					lastweekValue.setVisible(false);
				} else if (periodKey === "Weekly") {
					lastweekValue.setVisible(true);
				}
			}

			this.fnPir(oObjectPageController);
			// changes version active
			var switchExist = sap.ui.getCore().byId("switchBtn");
			if (switchExist) {

				var group = sap.ui.getCore().byId(
					"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::GroupElement"
				);
				var arr = group.getElements();

				group.removeElement(arr[0]);
				var statusField = sap.ui.getCore().byId("zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--com.sap.vocabularies.UI.v1.FieldGroup::Basic_Details::PlndIndepRqmtIsActive::Field");
				var statusTxt = statusField.getInnerControls()[0];

				statusTxt.setVisible(true);
				switchExist.destroy(true);
			}
			var fFooterId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmt--template::ObjectPage::FooterToolbar";
			var oFooter = sap.ui.getCore().byId(fFooterId);
			oFooter.setVisible(false);

		} else if (objectPageId === editPirObjectPageId) {

			var editId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--edit";
			var editBut = sap.ui.getCore().byId(editId);

			if (editBut) {
				editBut.firePress();
			}

			var errorMessageButtonId =
				"zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--ErrorMessageButton";
			var errorMessageButton = sap.ui.getCore().byId(errorMessageButtonId);

			var errorMessageButttonToolTip = oBundle.getText("FooterErrorMessageButtonToolTip");
			errorMessageButton.setTooltip(errorMessageButttonToolTip);
			errorMessageButton.setVisible(false);

			var saveId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--SaveDataBtn";
			var oSaveBut = sap.ui.getCore().byId(saveId);

			if (oSaveBut) {
				oSaveBut.setVisible(true);
			}

			var saveButttonText = oBundle.getText("FooterButtonSave");
			oSaveBut.setText(saveButttonText);

			var cancelId = "zns.zf_ftp.pir_upload_program::sap.suite.ui.generic.template.ObjectPage.view.Details::PlannedIndepRqmtObj--CancelDataBtn";
			var oCancelBut = sap.ui.getCore().byId(cancelId);

			var cancelButttonText = oBundle.getText("FooterButtonCancel");
			oCancelBut.setText(cancelButttonText);

			oSaveBut.detachPress();

			if (!editMode) {

				oSaveBut.detachPress("click");
				oSaveBut.attachBrowserEvent("click", function (event) {

					var oAppCtx = sap.ui.getCore().AppContext;

					if (!oAppCtx.changed) {
						var infoMessage = oBundle.getText("SaveNoModificationMessage");
						sap.m.MessageBox.information(
							infoMessage, {
								actions: sap.m.MessageBox.Action.CLOSE
							}
						);
						event.stopPropagation();
					}
				});

				oCancelBut.attachBrowserEvent("click", function (event) {

					var isDataChanged = sap.ushell.Container.getDirtyFlag();

					var oAppCtx = sap.ui.getCore().AppContext;

					if (isDataChanged === true) {

						if (!that._oPopover) {
							that._oPopover = sap.ui.xmlfragment("zns.zf_ftp.pir_upload_program.ext.fragment.CancelPopOver", that);
							that.getView().addDependent(that._oPopover);
						}
						that._oPopover.openBy(event.currentTarget);

					} else if (oAppCtx.UploadFlag) {

						if (oAppCtx.isErrMaterials) {

							var uploadUnSavedMaterialMessage = oBundle.getText("uploadUnSavedMaterialMessage");

							sap.m.MessageBox.warning(
								uploadUnSavedMaterialMessage, {
									actions: [sap.m.MessageBox.Action.OK, sap.m.MessageBox.Action.CANCEL],
									onClose: function (sAction) {
										if (sAction !== "CANCEL") {
											sap.ui.getCore().byId("backBtn").setEnabled(true);
											that.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
											sap.ushell.Container.setDirtyFlag(false);

											window.history.go(-1);

											if (sap.ui.getCore().byId("periodsInput")) {
												sap.ui.getCore().byId("periodsInput").destroyTokens();
											}
										}
									}
								}
							);
							event.stopPropagation();
						} else {
							sap.ui.getCore().byId("backBtn").setEnabled(true);
							that.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
							sap.ushell.Container.setDirtyFlag(false);
							window.history.go(-1);
						}
					} else {

						sap.ui.getCore().byId("backBtn").setEnabled(true);
						that.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
						sap.ushell.Container.setDirtyFlag(false);
						window.history.go(-1);
					}
					event.stopPropagation();
					oAppCtx.back = true;
				});

				editMode = true;
				
			}
		}
	},

	onMessagePopoverPress: function (oEvent) {
		this._getMessagePopover().openBy(oEvent.getSource());
	},

	_getMessagePopover: function () {
		// create popover lazily (singleton)
		if (!this._oMessagePopover) {
			this._oMessagePopover = sap.ui.xmlfragment(this.getView().getId(),
				"zns.zf_ftp.pir_upload_program.ext.fragment.MessagePopover", this);
			this.getView().addDependent(this._oMessagePopover);
		}
		return this._oMessagePopover;
	},

	onPressDiscard: function (oEvent) {
		sap.ui.getCore().byId("backBtn").setEnabled(true);
		this.getOwnerComponent().getModel("stateModel").setProperty("/changeMode", false);
		sap.ushell.Container.setDirtyFlag(false);
		window.history.go(-1);
		that._oPopover.close();
	}
});