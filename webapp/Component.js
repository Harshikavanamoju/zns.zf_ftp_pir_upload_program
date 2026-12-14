// sap.ui.define(
//     ["sap/suite/ui/generic/template/lib/AppComponent"],
//     function (Component) {
//         "use strict";

//         return Component.extend("zns.zf_ftp.pir_upload_program.Component", {
//             metadata: {
//                 manifest: "json"
//             }
//         });
//     }
// );





/*
 * Copyright (C) 2009-2024 SAP SE or an SAP affiliate company. All rights reserved.
 */
jQuery.sap.declare("zns.zf_ftp.pir_upload_program.Component");
sap.ui.getCore().loadLibrary("sap.ui.generic.app");
jQuery.sap.require("sap.ui.generic.app.AppComponent");

sap.ui.generic.app.AppComponent.extend("zns.zf_ftp.pir_upload_program.Component", {
	metadata: {
		"manifest": "json"
	},
	
	restore: function () {
		var AppId = this.getView().getId();
		var plantFilter = this.getView().byId(AppId + "--listReportFilter-filterItemControl_BASIC-Plant");

		plantFilter.getModel().refresh();
		plantFilter.refreshAggregation("items");

		plantFilter.clearSelection();

	}
});