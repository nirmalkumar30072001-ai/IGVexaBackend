const express = require("express");
const cors = require("cors");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors());

app.use(
    express.json({
        limit: "100kb"
    })
);


// =========================
// HEALTH CHECK
// =========================

app.get("/", (req, res) => {

    res.json({
        success: true,
        app: "IGVexa",
        status: "online"
    });

});


// =========================
// FETCH MEDIA
// =========================

app.post("/api/fetch", async (req, res) => {

    try {

        const { url } = req.body;


        // URL REQUIRED

        if (!url || typeof url !== "string") {

            return res.status(400).json({
                success: false,
                message: "Instagram URL is required"
            });

        }


        const cleanUrl = url.trim();


        // INSTAGRAM URL CHECK

        if (!isInstagramUrl(cleanUrl)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid Instagram URL"
            });

        }


        // DETECT MEDIA TYPE

        const type =
            detectMediaType(cleanUrl);


        // TEMPORARY RESPONSE
        //
        // Actual authorized/public media
        // provider will be connected later.

        return res.json({

            success: true,

            type: type,

            title: "Instagram Media",

            username: "Instagram Media",

            thumbnail: "",

            downloadUrl: "",

            message:
                "Media information endpoint is working"

        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message:
                "Unable to process the request"

        });

    }

});


// =========================
// INSTAGRAM URL VALIDATION
// =========================

function isInstagramUrl(url) {

    try {

        const parsed =
            new URL(url);


        const hostname =
            parsed.hostname
                .toLowerCase()
                .replace(/^www\./, "");


        return (
            hostname === "instagram.com" ||
            hostname === "instagr.am"
        );

    } catch (error) {

        return false;

    }

}


// =========================
// MEDIA TYPE DETECTION
// =========================

function detectMediaType(url) {

    try {

        const parsed =
            new URL(url);

        const path =
            parsed.pathname.toLowerCase();


        if (
            path.includes("/reel/") ||
            path.includes("/reels/")
        ) {

            return "reel";

        }


        if (
            path.includes("/stories/")
        ) {

            return "story";

        }


        if (
            path.includes("/p/")
        ) {

            return "post";

        }


        if (
            path.includes("/tv/")
        ) {

            return "video";

        }


        if (
            path.includes("/s/")
        ) {

            return "share";

        }


        return "profile";

    } catch (error) {

        return "unknown";

    }

}


// =========================
// SERVER
// =========================

app.listen(
    PORT,
    "0.0.0.0",
    () => {

        console.log(
            `IGVexa backend running on port ${PORT}`
        );

    }
);
