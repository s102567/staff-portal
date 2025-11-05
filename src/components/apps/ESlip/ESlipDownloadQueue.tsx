import DownloadQueue from "@components/common/DownloadQueue";
import ESlipContext from "@contexts/ESlip/ESlipContext";
import { Box } from "@mui/material";
import { downloadCSVFileFromBase64 } from "@services/FileService/FIleService";
import React, { useContext, useEffect, useState } from 'react'

const ESlipDownloadQueue = () => {
    const { fileDownload, setFileDownload } = useContext(ESlipContext);
    const [fadeIn, setFadein] = useState(false);

    useEffect(() => {
        if (fileDownload && fileDownload.length !== 0) {
            setTimeout(() => {
                setFadein(true);
            }, 100);
        } else {
            fadeIn && setFadein(false);
        }
    }, [fileDownload]);

    const handleClose = () => {
        setTimeout(() => {
            setFileDownload && setFileDownload([]);
        }, 100);
    };

    useEffect(() => {
        const handleServiceWorkerMessage = (event: MessageEvent) => {
            const { type, payload } = event.data;
            if (type === 'eslip_download') {
                const { result: { status, data, requestId } } = payload.message;
                let isComplete;
                if (status === "00") {
                    let filename;
                    // let timeoutId;
                    setFileDownload && setFileDownload(prev => prev.map(v => {
                        if (v.requestId === requestId) {
                            filename = v.filename;
                            // timeoutId = v.timeoutId;
                            isComplete = v.status === "S";
                            return ({ ...v, status: "S" });
                        }
                        return v;
                    }));
                    // timeoutId && clearTimeout(timeoutId); // Clear Timeout
                    !isComplete && filename && downloadCSVFileFromBase64(data, filename);
                } else {
                    // let timeoutId;
                    setFileDownload && setFileDownload(prev => prev.map(v => {
                        if (v.requestId === requestId) {
                            // timeoutId = v.timeoutId;
                            isComplete = v.status === "S";
                            return ({ ...v, status: isComplete ? v.status : "R" });
                        }
                        return v;
                    }));
                    // timeoutId && clearTimeout(timeoutId); // Clear Timeout
                }
            }
        }

        navigator.serviceWorker.addEventListener("message", handleServiceWorkerMessage);

        return () => {
            navigator.serviceWorker.removeEventListener("message", handleServiceWorkerMessage);
        }
    }, []);

    return (
        <>
            {fileDownload && fileDownload.length !== 0 &&
                <Box sx={{ transition: "opacity 0.3s ease", opacity: fadeIn ? 1 : 0 }}>
                    <DownloadQueue
                        title="Downloading CSV File"
                        files={fileDownload.map(v => ({ filename: v.filename, status: v.status, requestId: v.requestId, onRetry: v.onRetry }))}
                        onClose={handleClose}
                    />
                </Box>
            }
        </>
    )
}

export default ESlipDownloadQueue;