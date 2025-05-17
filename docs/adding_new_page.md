# Adding a New Page to inBestia Dashboard

This document explains the process for adding a new page to the inBestia Dashboard using our multi-page application approach with Rails and Ant Design.

## Overview

The inBestia Dashboard now uses a hybrid approach that combines:
1. **Rails** for server-side routing and controllers
2. **Ant Design** for UI components
3. **React** for client-side interactivity
4. **Turbo** for smooth navigation

Each page has its own JavaScript bundle and Rails view, while sharing a common layout.

## Step-by-Step Instructions

### 1. Create the Controller Action

First, create or update a controller for your new page:

```ruby
# app/controllers/your_controller.rb
class YourController < ApplicationController
  def your_action
    # Load data from API client
    @api_client = ApiClient.new
    @data = @api_client.get_some_data
    
    respond_to do |format|
      format.html
      format.json { render json: { data: @data } }
    end
  end
end
```

### 2. Add the Route

Add a route in `config/routes.rb`:

```ruby
# config/routes.rb
Rails.application.routes.draw do
  # Existing routes...
  
  # Add your new route
  get '/your_page', to: 'your#your_action'
end
```

### 3. Create the View Template

Create a view template for your page:

```erb
<%# app/views/your/your_action.html.erb %>
<% content_for :title, "Your Page Title" %>

<% content_for :page_bundle do %>
  <script type="module" src="/assets/your_page.js"></script>
<% end %>

<div class="your-page">
  <div id="your_page-container">
    <!-- The React component will be mounted here -->
    <div class="loading-container">
      <div style="text-align: center; padding: 40px;">
        <div class="ant-spin ant-spin-lg ant-spin-spinning">
          <span class="ant-spin-dot ant-spin-dot-spin">
            <i class="ant-spin-dot-item"></i>
            <i class="ant-spin-dot-item"></i>
            <i class="ant-spin-dot-item"></i>
            <i class="ant-spin-dot-item"></i>
          </span>
        </div>
        <div style="margin-top: 16px;">Loading your page data...</div>
      </div>
    </div>
  </div>
</div>

<% content_for :extra_styles do %>
<style>
  .your-page {
    padding: 24px;
  }
</style>
<% end %>
```

### 4. Create the React Component

Create a React component for your page:

```jsx
// app/javascript/pages/your_page.js
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  ConfigProvider, 
  theme, 
  Card,
  Row,
  Col,
  // Import other Ant Design components as needed
} from 'antd';

const YourPageComponent = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch data from API
        const response = await fetch('/api/v1/your_endpoint');
        const result = await response.json();
        
        setData(result.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  return (
    <div className="your-page-content">
      <Card loading={loading} title="Your Page">
        {data ? (
          <div>
            {/* Render your content using Ant Design components */}
            <p>Your page content goes here</p>
          </div>
        ) : (
          <p>No data available</p>
        )}
      </Card>
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('your_page-container');
  
  if (container) {
    const root = createRoot(container);
    
    // Get the theme from the body class
    const isDarkMode = document.body.classList.contains('dark-theme');
    
    root.render(
      <ConfigProvider
        theme={{
          algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 6,
          },
        }}
      >
        <YourPageComponent />
      </ConfigProvider>
    );
  }
});
```

### 5. Update esbuild Configuration

Ensure your new page is included in the esbuild entry points by updating the configuration:

```javascript
// esbuild.config.js
const entryPoints = {
  // Existing entry points...
  
  // Add your new page
  'your_page': 'app/javascript/pages/your_page.js',
};
```

### 6. Add to Navigation Menu

Update the menu items in `layout_bundle.js` to include your new page:

```jsx
// In the AppLayout component in app/javascript/layout_bundle.js

// Define menu items with server-side links
const menuItems = [
  // Existing menu items...
  
  // Add your new page
  {
    key: 'your_page',
    icon: <YourIcon />,
    label: <a href="/your_page">Your Page</a>,
  },
];

// Update the getSelectedKey and getContentTitle functions
const getSelectedKey = () => {
  // Existing conditions...
  if (currentPath.includes('/your_page')) return ['your_page'];
  // ...
};

const getContentTitle = () => {
  // Existing conditions...
  if (currentPath.includes('/your_page')) return 'Your Page';
  // ...
};
```

### 7. Build Assets and Test

Build your JavaScript assets and test the new page:

```bash
yarn build:dev
```

Visit `http://localhost:3000/your_page` to see your new page.

## Best Practices

### Data Loading

1. **Initial Data Loading**:
   - Use server-side data when available by passing it to the component via data attributes
   - Load data via API calls for dynamic updates

2. **State Management**:
   - Use React's `useState` and `useEffect` for simple state management
   - For more complex state, consider using React Context or Redux

### Component Structure

1. **Page Components**:
   - Create a main component for the page
   - Break down the UI into smaller, reusable components
   - Use Ant Design components for consistent UI

2. **Styling**:
   - Use Ant Design's styling system for most components
   - Add custom styles using CSS in the view template or inline styles in the component

### Error Handling

1. **Loading States**:
   - Always include loading indicators
   - Use Ant Design's `Spin` or `Skeleton` components

2. **Error States**:
   - Handle API errors gracefully
   - Display user-friendly error messages

## Example API Endpoints

Your page might need to use API endpoints. Here are some examples of how to create them:

```ruby
# config/routes.rb
namespace :api do
  namespace :v1 do
    get 'your_endpoint', to: 'your_api#your_endpoint'
    post 'your_action', to: 'your_api#your_action'
  end
end

# app/controllers/api/v1/your_api_controller.rb
module Api
  module V1
    class YourApiController < ApplicationController
      def your_endpoint
        @api_client = ApiClient.new
        data = @api_client.get_your_data
        render json: { data: data }
      end
      
      def your_action
        @api_client = ApiClient.new
        result = @api_client.do_your_action(params[:parameter])
        render json: { result: result }
      end
    end
  end
end
```

## Troubleshooting

### Common Issues

1. **JavaScript not loading**:
   - Check browser console for errors
   - Make sure the entry point is correctly defined in `esbuild.config.js`
   - Run `yarn clean && yarn build:dev` to rebuild assets

2. **Layout issues**:
   - Ensure the content container has the correct ID
   - Check CSS conflicts that might affect the layout

3. **API data not loading**:
   - Verify the API endpoint is correctly defined
   - Check network tab in developer tools for request/response
   - Ensure error handling is implemented properly

### Getting Help

If you encounter issues, reach out to the development team for assistance. Reference this documentation as a starting point for troubleshooting.