import { Box } from '@mui/material';
import { Viewer } from '@react-pdf-viewer/core';
import React, { useEffect, useState } from 'react'
import { toolbarPlugin, ToolbarSlot } from '@react-pdf-viewer/toolbar';

interface PDFViewerProps {
    file?: any;
    url?: any;
}

const PDFViewer = (props: PDFViewerProps) => {
    const { file, url } = props;
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const toolbarPluginInstance = toolbarPlugin();
    const { Toolbar } = toolbarPluginInstance;

    useEffect(() => {
        if (file) {
            const blobUrl = URL.createObjectURL(file);
            setPdfUrl(blobUrl);

            // Cleanup old blob URL when file changes
            return () => {
                URL.revokeObjectURL(blobUrl);
            };
        } else if (url) {
            setPdfUrl(url);
        }
    }, [file, url]);

    return (
        <>
            {pdfUrl && (
                <Box
                    className="rpv-core__viewer"
                    sx={{
                        border: '1px solid rgba(0, 0, 0, 0.3)',
                        display: 'flex',
                        maxHeight: 'calc(100vh - 100px)',
                        position: 'relative',
                    }}
                >
                    <Box
                        sx={{
                            alignItems: 'center',
                            backgroundColor: '#eeeeee',
                            border: '1px solid rgba(0, 0, 0, 0.2)',
                            borderRadius: '2px',
                            bottom: '40px',
                            display: 'flex',
                            left: '50%',
                            padding: '4px',
                            position: 'absolute',
                            transform: 'translate(-50%, 0)',
                            zIndex: 1,
                        }}
                    >
                        <Toolbar>
                            {(props: ToolbarSlot) => {
                                const {
                                    CurrentPageInput,
                                    Download,
                                    GoToNextPage,
                                    GoToPreviousPage,
                                    NumberOfPages,
                                    Print,
                                    ZoomIn,
                                    ZoomOut,
                                } = props;
                                return (
                                    <>
                                        <div style={{ padding: '0px 2px' }}>
                                            <ZoomOut />
                                        </div>
                                        <div style={{ padding: '0px 2px' }}>
                                            <ZoomIn />
                                        </div>
                                        <div style={{ padding: '0px 2px', marginLeft: 'auto' }}>
                                            <GoToPreviousPage />
                                        </div>
                                        <div style={{ padding: '0px 2px', width: '4rem' }}>
                                            <CurrentPageInput />
                                        </div>
                                        <div style={{ padding: '0px 2px' }}>
                                            / <NumberOfPages />
                                        </div>
                                        <div style={{ padding: '0px 2px' }}>
                                            <GoToNextPage />
                                        </div>
                                        <div style={{ padding: '0px 2px' }}>
                                            <Download />
                                        </div>
                                        <div style={{ padding: '0px 2px' }}>
                                            <Print />
                                        </div>
                                    </>
                                );
                            }}
                        </Toolbar>
                    </Box>
                    <Box
                        sx={{
                            flex: 1,
                            overflow: 'hidden',
                        }}
                    >
                        <Viewer
                            fileUrl={pdfUrl}
                            plugins={[toolbarPluginInstance]} defaultScale={1}
                        />
                    </Box>
                </Box>
            )}
        </>
    );
};

export default PDFViewer