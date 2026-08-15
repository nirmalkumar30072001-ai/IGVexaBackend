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


        // API KEY CHECK

        const apiKey =
            process.env.REELDOWNLOAD_API_KEY;

        if (!apiKey) {

            console.error(
                "REELDOWNLOAD_API_KEY is missing"
            );

            return res.status(500).json({
                success: false,
                message: "Media API is not configured"
            });

        }


        // DETECT MEDIA TYPE

        const type =
            detectMediaType(cleanUrl);


        // =========================
        // CALL REELDOWNLOAD API
        // =========================

        const apiUrl =
            new URL(
                "https://cdn.reeldownload.net/fetch"
            );

        apiUrl.searchParams.set(
            "apikey",
            apiKey
        );

        apiUrl.searchParams.set(
            "url",
            cleanUrl
        );


        console.log(
            "Fetching Instagram media:",
            cleanUrl
        );


        const apiResponse =
            await fetch(
                apiUrl.toString(),
                {
                    method: "GET"
                }
            );


        // =========================
        // API RESPONSE
        // =========================

        const data =
            await apiResponse.json();


        console.log(
            "Media API status:",
            apiResponse.status
        );


        // =========================
        // API ERROR
        // =========================

        if (
            !apiResponse.ok ||
            data.status !== "success"
        ) {

            console.error(
                "Media API error:",
                data
            );

            return res.status(
                apiResponse.status >= 400
                    ? apiResponse.status
                    : 500
            ).json({

                success: false,

                message:
                    data.message ||
                    "Unable to fetch Instagram media"

            });

        }


        // =========================
        // DOWNLOAD URL
        // =========================

        const downloadUrl =
            data.url || "";


        if (!downloadUrl) {

            return res.status(502).json({

                success: false,

                message:
                    "Media API did not return a download URL"

            });

        }


        // =========================
        // SUCCESS
        // =========================

        return res.json({

            success: true,

            type:
                data.type ||
                type,

            title:
                "Instagram Media",

            username:
                "Instagram Media",

            thumbnail:
                data.thumbnail ||
                "",

            downloadUrl:
                downloadUrl,

            filename:
                data.filename ||
                "instagram_media",

            message:
                "Media fetched successfully"

        });


    } catch (error) {

        console.error(
            "FETCH MEDIA ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Unable to process the media request"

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
