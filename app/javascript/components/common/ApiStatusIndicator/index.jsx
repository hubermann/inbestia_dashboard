import React, { useState, useEffect } from 'react';
import { Tooltip, Badge } from 'antd';
import { ApiOutlined } from '@ant-design/icons';

const ApiStatusIndicator = () => {
  const [apiStatus, setApiStatus] = useState({
    online: false,
    useMock: true,
    loading: true
  });

  useEffect(() => {
    fetchApiStatus();
    // Refresh status every 30 seconds
    const intervalId = setInterval(fetchApiStatus, 30000);
    return () => clearInterval(intervalId);
  }, []);

  const fetchApiStatus = async () => {
    try {
      const response = await fetch('/api/v1/info');
      if (response.ok) {
        const data = await response.json();
        setApiStatus({
          online: data.api_online,
          useMock: data.use_mock,
          loading: false
        });
      } else {
        setApiStatus({
          online: false,
          useMock: true,
          loading: false
        });
      }
    } catch (error) {
      console.error('Error fetching API status:', error);
      setApiStatus({
        online: false,
        useMock: true,
        loading: false
      });
    }
  };

  // Determine tooltip text
  const getTooltipText = () => {
    if (apiStatus.loading) return 'Checking API status...';
    if (!apiStatus.online) return 'InBestia API is offline';
    return `InBestia API is online (${apiStatus.useMock ? 'Mock Data' : 'Real Data'})`;
  };

  return (
    <Tooltip title={getTooltipText()}>
      <Badge
        dot
        status={apiStatus.loading ? 'processing' : (apiStatus.online ? 'success' : 'error')}
        offset={[0, 0]}
      >
        <ApiOutlined 
          style={{ 
            fontSize: '16px', 
            color: 'white',
            marginRight: '8px' 
          }} 
        />
      </Badge>
    </Tooltip>
  );
};

export default ApiStatusIndicator;