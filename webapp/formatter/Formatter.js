/*
 * Copyright (C) 2009-2024 SAP SE or an SAP affiliate company. All rights reserved.
 */
sap.ui.define(["sap/ui/core/mvc/Controller"],
	function (Controller) {
		"use strict";

		var Formatter = {

			formatVersionText: function (version,versiontext) {
				
				var combinedVersionText = version + " (" + versiontext + ") ";
				return combinedVersionText;
			},
			formatRequirementText: function (reqType,reqTypeText) {
				
				var combinedReqTypeText = reqType + " (" + reqTypeText + ") ";
				return combinedReqTypeText;
			}
		};
		return Formatter;
	}, /* bExport= */ true);