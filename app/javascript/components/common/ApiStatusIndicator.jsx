import React, { useState, useEffect } from 'react';
import { Tooltip, Badge } from 'antd';
import { ApiOutlined } from '@ant-design/icons';

/**
 * Component that displays the status of the InBestia API in the header
 * Shows a badge that is green when API is online, red when offline
 * Displays a tooltip with more information about the API status
 */
const ApiStatusIndicator = () => {
  const [apiStatus, setApiStatus] = useState({
    isOnline: false,
    loading: true,
    lastChecked: null,
    dataMode: null,
    error: null
  });

  // Function to fetch API status
  const checkApiStatus = async () => {
    try {
      // First try the /api/v1/info endpoint through our proxy
      const response = await fetch('/api/v1/info');

      if (response.ok) {
        const data = await response.json();
        console.log('API Response:', data);
        setApiStatus({
          isOnline: data.status !== 'offline',
          dataMode: data.data_mode || 'unknown',
          loading: false,
          lastChecked: new Date(),
          error: null
        });
      } else {
        // If info endpoint fails, try the /health endpoint through our proxy
        const healthResponse = await fetch('/health');
        if (healthResponse.ok) {
          const text = await healthResponse.text();
          console.log('Health Response:', text);
          setApiStatus({
            isOnline: text.includes('inBestia API funcionando correctamente'),
            dataMode: window.USE_MOCK_API ? 'mock' : 'real',
            loading: false,
            lastChecked: new Date(),
            error: null
          });
        } else {
          throw new Error(`API is offline (Status: ${healthResponse.status})`);
        }
      }
    } catch (error) {
      console.error('Error checking API status:', error);
      setApiStatus({
        isOnline: false,
        dataMode: null,
        loading: false,
        lastChecked: new Date(),
        error: error.message
      });
    }
  };

  // Check API status on component mount and every 30 seconds
  useEffect(() => {
    checkApiStatus();

    // Set up interval to check status every 30 seconds
    const intervalId = setInterval(() => {
      checkApiStatus();
    }, 30000);

    // Clean up interval on unmount
    return () => clearInterval(intervalId);
  }, []);

  // Format last checked time
  const getLastCheckedTime = () => {
    if (!apiStatus.lastChecked) return '';
    return apiStatus.lastChecked.toLocaleTimeString();
  };

  // Get tooltip text based on API status
  const getTooltipText = () => {
    console.log('Current API Status:', apiStatus);

    if (apiStatus.loading) {
      return 'Comprobando estado de la API...';
    }

    if (!apiStatus.isOnline) {
      return `API offline o no disponible${apiStatus.error ? ` (${apiStatus.error})` : ''}`;
    }

    let dataModeText;
    if (apiStatus.dataMode === 'real') {
      dataModeText = 'Usando datos reales';
    } else if (apiStatus.dataMode === 'mock') {
      dataModeText = 'Usando datos simulados (API no accesible)';
    } else {
      dataModeText = 'Modo de datos desconocido';
    }

    return `API online. ${dataModeText}. Última comprobación: ${getLastCheckedTime()}`;
  };

  // Get the badge status color
  const getBadgeStatus = () => {
    if (apiStatus.loading) return 'processing';
    if (!apiStatus.isOnline) return 'error';
    return apiStatus.dataMode === 'mock' ? 'warning' : 'success';
  };

  return (
    <Tooltip title={getTooltipText()} placement="bottom">
      <Badge status={getBadgeStatus()}
        style={{ cursor: 'pointer' }}
        onClick={checkApiStatus}
      >
        <ApiOutlined style={{ fontSize: '18px', marginRight: '4px' }} />
      </Badge>
    </Tooltip>
  );
};

export default ApiStatusIndicator;
