use reverb_component::Component;

use conformal_vst_wrapper::{
    ClassID, ClassInfoBuilder, EffectClass, HostInfo, Info, ResizingOptions,
};

const CID: ClassID = [
    0x02, 0xec, 0x71, 0x35, 0x3a, 0x08, 0x47, 0x26, 0x97, 0xb9, 0xad, 0xad, 0xaf, 0x40, 0x1c, 0xb8,
];
const EDIT_CONTROLLER_CID: ClassID = [
    0xbe, 0xc3, 0xdc, 0xbf, 0xe0, 0x33, 0x46, 0xa4, 0xaa, 0x57, 0xb2, 0xdc, 0xa5, 0xe2, 0xac, 0xe0,
];

conformal_vst_wrapper::wrap_factory!(
    &const {
        [&EffectClass {
            info: ClassInfoBuilder::new(
                "Fluffyverb",
                CID,
                EDIT_CONTROLLER_CID,
                conformal_vst_wrapper::UiSize {
                    width: 600,
                    height: 400,
                },
            )
            .resizable(ResizingOptions {
                ui_min_size: Some(conformal_vst_wrapper::UiSize {
                    width: 600,
                    height: 400,
                }),
                ui_max_size: None,
            })
            .build(),
            factory: |_: &HostInfo| -> Component { Default::default() },
            category: "Fx",
            bypass_id: "bypass",
        }]
    },
    Info {
        vendor: "Bilinear Audio",
        url: "http://github.com/russellmcc/bilinear-audio",
        email: "test@example.com",
        version: match option_env!("CONFORMAL_PLUGIN_VERSION") {
            Some(version) => version,
            None => "0.0.0",
        },
    }
);
