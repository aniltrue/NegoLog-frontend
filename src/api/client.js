import axios from "axios";


// Turn any failed request into a plain string so every page can show it safely.
export const describeError = (error) => {
    const data = error && error.response && error.response.data;

    if (data && typeof data === "object" && data.errorMessage) {
        return String(data.errorMessage);
    }

    if (error && error.response) {
        return "The server returned an error (" + error.response.status + ").";
    }

    if (error && error.request) {
        return "Cannot reach the NegoLog server. Check that it is still running.";
    }

    return String((error && error.message) || error);
};


// The interface is served by the same Flask app as the API (/api), so the requests use relative URLs.
// Each request resolves to the response data, or to {error: true, errorMessage} when it fails.
export const request = async (method, url, data = undefined) => {
    const body = JSON.stringify(data ?? {});
    const headers = {"Content-Type": "application/json"};

    try {
        const response = method === "get" ? await axios.get(url) :
            method === "delete" ? await axios.delete(url, {data: body, headers}) :
                await axios[method](url, body, {headers});

        return response.data;
    } catch (error) {
        return {error: true, errorMessage: describeError(error)};
    }
};
