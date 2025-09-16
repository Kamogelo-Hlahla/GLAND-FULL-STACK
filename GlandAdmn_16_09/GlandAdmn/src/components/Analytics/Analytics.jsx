// components/Analytics/Analytics.js
import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import { TrendingUp, ShoppingBag, Gem, DollarSign, BarChart3, Sparkles, Crown, ThumbsDown } from 'lucide-react';
import axios from 'axios';
import '../../../public/styles/Analytics.scss';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Analytics = () => {
 
  const [timeFilter, setTimeFilter] = useState('3m');
  const [loading, setLoading] = useState(false);
  const [materialsData, setMaterialsData] = useState([]);
  const [bestMaterial, setBestMaterial] = useState(null);
  const [timeRange, setTimeRange] = useState('12m');
  const [comparePrevious, setComparePrevious] = useState(true);
  const [activeMetric, setActiveMetric] = useState('revenue');
  const [categoryData, setCategoryData] = useState([]);
  const [ordersData, setOrdersData] = useState(null);
  const [saleProducts, setSaleProducts] = useState([]);
  const [worstSaleProducts, setWorstSaleProducts] = useState([]);
  const [salesPerformanceData, setSalesPerformanceData] = useState({
    summary: {
      totalRevenue: 0,
      totalOrders: 0,
      averageOrderValue: 0,
      growthRate: 0
    },
    monthlyData: []
  });

  const materialColors = {
    'Gold': 'rgba(255, 215, 0, 0.8)',        // Classic gold
    'Silver': 'rgba(192, 192, 192, 0.8)',     // Metallic silver
    'Platinum': 'rgba(229, 228, 226, 0.8)',   // Light grayish-white
    'E-Waste': 'rgba(128, 128, 128, 0.8)',    // Medium gray
    'Stainless Steel': 'rgba(168, 168, 168, 0.8)', // Steel gray
    'Titanium': 'rgba(135, 134, 129, 0.8)',   // Dark gray with slight blue tint
    'Copper': 'rgba(184, 115, 51, 0.8)',      // Rich copper
    'Tungsten': 'rgba(62, 58, 57, 0.8)',      // Very dark gray/black
    'Rose Gold': 'rgba(233, 174, 166, 0.8)',  // Pinkish gold
    'Rose': 'rgba(255, 105, 180, 0.8)'        // Bright pink (distinct from Rose Gold)
  };

  const materialBorderColors = {
    'Gold': 'rgba(255, 215, 0, 1)',
    'Silver': 'rgba(192, 192, 192, 1)',
    'Platinum': 'rgba(229, 228, 226, 1)',
    'E-Waste': 'rgba(128, 128, 128, 1)',
    'Stainless Steel': 'rgba(168, 168, 168, 1)',
    'Titanium': 'rgba(135, 134, 129, 1)',
    'Copper': 'rgba(184, 115, 51, 1)',
    'Tungsten': 'rgba(62, 58, 57, 1)',
    'Rose Gold': 'rgba(233, 174, 166, 1)',
    'Rose': 'rgba(255, 105, 180, 1)'
  };


  const timeFilterOptions = {
    '3m': 'Last 3 Months',
    '6m': 'Last 6 Months', 
    '12m': 'Last 12 Months',
    '13m': 'Last 13 Months'
  };



  // Fetch both materials and category data
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      setLoading(true);
      try {
        // Fetch materials data
        const materialsResponse = await axios.get('http://localhost:8080/analytics/get-sales-by-materials', {
          params: { timeStamp: timeFilter }
        });
        
        // Fetch category data
        const categoryResponse = await axios.get('http://localhost:8080/analytics/get-sales-by-categories', {
          params: { timeStamp: timeFilter }
        });

        const saleProductsResponse = await axios.get('http://localhost:8080/analytics/get-top-sale-products');


         if (saleProductsResponse.data && saleProductsResponse.data) {
          setSaleProducts(saleProductsResponse.data);
        }
        
        if (materialsResponse.data && Array.isArray(materialsResponse.data)) {
          setMaterialsData(materialsResponse.data);
          if (materialsResponse.data.length > 0) {
            const best = materialsResponse.data.reduce((prev, current) => 
              (prev.revenueValue > current.revenueValue) ? prev : current
            );
            setBestMaterial(best);
          }
        }
        
        if (categoryResponse.data && Array.isArray(categoryResponse.data)) {
          setCategoryData(categoryResponse.data);
        }
      } catch (error) {
        console.error('Error fetching analytics data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [timeFilter]);






   useEffect(() => {
    const fetchWorstSaleProducts = async () => {
      try {
        const response = await axios.get('http://localhost:8080/analytics/get-worst-sale-products');
        if (response.data) {
          setWorstSaleProducts(response.data);
        }
      } catch (error) {
        console.error('Error fetching worst sale products:', error);
      }
    };

    fetchWorstSaleProducts();
  }, []);


  // Fetch orders data when timeFilter or activeMetric changes
  useEffect(() => {
    const fetchOrdersData = async () => {
      if (activeMetric === 'orders') {
        setLoading(true);
        try {
          const response = await axios.get('http://localhost:8080/analytics/get-overview', {
            params: {
              overviewType: 'Orders',
              timeStamp: timeFilter
            }
          });
          setOrdersData(response.data);
        } catch (error) {
          console.error('Error fetching orders data:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchOrdersData();
  }, [timeFilter, activeMetric]);



  useEffect(() => {
    const fetchSalesPerformance = async () => {
      try {
        const response = await axios.get('http://localhost:8080/analytics/get-sales-performance-overview');
        setSalesPerformanceData(response.data);
      } catch (error) {
        console.error('Error fetching sales performance data:', error);
      }
    };

    fetchSalesPerformance();
  }, []); 

  // Sample data - in a real app, this would come from your API
  const performanceData = {
    revenue: {
      current: [12000, 19000, 15000, 25000, 22000, 30000, 35000, 40000, 38000, 42000, 45000, 50000],
      previous: [10000, 15000, 13000, 21000, 19000, 25000, 30000, 35000, 32000, 38000, 40000, 42000]
    },
    orders: {
      current: [45, 62, 58, 78, 72, 95, 112, 125, 118, 135, 142, 156],
      previous: [40, 55, 50, 65, 60, 80, 95, 105, 100, 115, 120, 130]
    },
    profit: {
      current: [52, 55, 58, 60, 62, 65, 63, 67, 65, 68, 70, 72],
      previous: [50, 52, 54, 56, 58, 60, 59, 62, 61, 63, 65, 67]
    },
    average: {
      current: [267, 306, 259, 321, 306, 316, 313, 320, 322, 311, 317, 321],
      previous: [250, 273, 260, 323, 317, 313, 316, 333, 320, 330, 333, 323]
    }
  };


    // Function to get chart data based on selected metric
  const getPerformanceChartData = () => {
    if (activeMetric === 'orders' && ordersData) {
      return {
        labels: ordersData.labels,
        datasets: [
          {
            label: `Current ${timeRangeLabel[timeRange]}`,
            data: ordersData.currentAndPreviousOrders.current,
            borderColor: 'rgba(123, 220, 181, 1)',
            backgroundColor: 'rgba(123, 220, 181, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: 'rgba(123, 220, 181, 1)',
            pointBorderColor: '#000',
            pointRadius: 4,
            pointHoverRadius: 6
          },
          comparePrevious && {
            label: `Previous ${timeRangeLabel[timeRange]}`,
            data: ordersData.currentAndPreviousOrders.previous,
            borderColor: 'rgba(86, 171, 255, 1)',
            backgroundColor: 'rgba(86, 171, 255, 0.1)',
            fill: true,
            tension: 0.4,
            borderDash: [5, 5],
            pointBackgroundColor: 'rgba(86, 171, 255, 1)',
            pointBorderColor: '#000',
            pointRadius: 4,
            pointHoverRadius: 6
          }
        ].filter(Boolean)
      };
    } else {
      const metricData = performanceData[activeMetric];
      const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      return {
        labels,
        datasets: [
          {
            label: `Current ${timeRangeLabel[timeRange]}`,
            data: metricData.current,
            borderColor: 'rgba(123, 220, 181, 1)',
            backgroundColor: 'rgba(123, 220, 181, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: 'rgba(123, 220, 181, 1)',
            pointBorderColor: '#000',
            pointRadius: 4,
            pointHoverRadius: 6
          },
          comparePrevious && {
            label: `Previous ${timeRangeLabel[timeRange]}`,
            data: metricData.previous,
            borderColor: 'rgba(86, 171, 255, 1)',
            backgroundColor: 'rgba(86, 171, 255, 0.1)',
            fill: true,
            tension: 0.4,
            borderDash: [5, 5],
            pointBackgroundColor: 'rgba(86, 171, 255, 1)',
            pointBorderColor: '#000',
            pointRadius: 4,
            pointHoverRadius: 6
          }
        ].filter(Boolean)
      };
    }
  };


  // Time range labels
  const timeRangeLabel = {
    '3m': '3 Months',
    '6m': '6 Months',
    '12m': '12 Months',
    'ytd': 'Year',
    'all': 'Period'
  };


  // Chart options
  const performanceChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#ffffff',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              if (activeMetric === 'revenue') {
                label += new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD'
                }).format(context.parsed.y);
              } else if (activeMetric === 'profit') {
                label += context.parsed.y + '%';
              } else if (activeMetric === 'average') {
                label += new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD'
                }).format(context.parsed.y);
              } else {
                label += context.parsed.y;
              }
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        },
        ticks: {
          color: '#bdbdbd'
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        },
        ticks: {
          color: '#bdbdbd',
          callback: function(value) {
            if (activeMetric === 'revenue') {
              return '$' + (value / 1000) + 'k';
            } else if (activeMetric === 'profit') {
              return value + '%';
            } else if (activeMetric === 'average') {
              return '$' + value;
            }
            return value;
          }
        }
      }
    },
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    }
  };




  // Mock jewelry data - more comprehensive
  const mockJewelryData = {
   
    topProducts: [
      { id: 1, name: 'Diamond Ring', revenue: 18500, units: 37, material: 'Gold', category: 'Rings', profitMargin: 65 },
      { id: 2, name: 'Pearl Necklace', revenue: 15200, units: 28, material: 'Silver', category: 'Necklaces', profitMargin: 55 },
      { id: 3, name: 'Sapphire Bracelet', revenue: 12800, units: 25, material: 'Platinum', category: 'Bracelets', profitMargin: 70 },
      { id: 4, name: 'Emerald Earrings', revenue: 9800, units: 22, material: 'Gold', category: 'Earrings', profitMargin: 60 },
      { id: 5, name: 'Ruby Pendant', revenue: 7500, units: 18, material: 'Rose Gold', category: 'Pendants', profitMargin: 58 }
    ],
    salesByCategory: [
      { category: 'Rings', value: 35, revenue: 24500, trend: 'up' },
      { category: 'Necklaces', value: 25, revenue: 17500, trend: 'stable' },
      { category: 'Earrings', value: 20, revenue: 14000, trend: 'up' },
      { category: 'Bracelets', value: 15, revenue: 10500, trend: 'down' },
      { category: 'Pendants', value: 5, revenue: 3500, trend: 'up' }
    ],
    customerDemographics: {
      ageGroups: [
        { group: '18-24', percentage: 15 },
        { group: '25-34', percentage: 35 },
        { group: '35-44', percentage: 25 },
        { group: '45-54', percentage: 15 },
        { group: '55+', percentage: 10 }
      ],
      gender: [
        { group: 'Female', percentage: 75 },
        { group: 'Male', percentage: 20 },
        { group: 'Other', percentage: 5 }
      ]
    },
    itemsOnSale: [
      { id: 101, name: 'Gold Chain', originalPrice: 500, salePrice: 350, discount: 30, material: 'Gold', salesVolume: 42 },
      { id: 102, name: 'Diamond Studs', originalPrice: 1200, salePrice: 840, discount: 30, material: 'Platinum', salesVolume: 28 },
      { id: 103, name: 'Silver Bangle', originalPrice: 250, salePrice: 175, discount: 30, material: 'Silver', salesVolume: 65 },
      { id: 104, name: 'Pearl Ring', originalPrice: 400, salePrice: 300, discount: 25, material: 'Gold', salesVolume: 38 }
    ],
    profitMargins: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      data: [52, 55, 58, 60, 62, 65, 63, 67, 65, 68, 70, 72]
    }
  };


const salesChartOptions = {
  responsive: true,
  plugins: {
    legend: {
      position: 'top',
      labels: {
        color: '#ffffff',
        font: {
          size: 12
        }
      }
    },
    title: {
      display: true,
      text: 'Sales Performance',
      color: '#ffffff',
      font: {
        size: 16,
        weight: 'normal'
      }
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          return new Intl.NumberFormat('en-ZA', {
            style: 'currency',
            currency: 'ZAR'
          }).format(context.parsed.y);
        }
      }
    }
  },
  scales: {
    x: {
      grid: {
        color: 'rgba(255, 255, 255, 0.05)'
      },
      ticks: {
        color: '#bdbdbd'
      }
    },
    y: {
      grid: {
        color: 'rgba(255, 255, 255, 0.05)'
      },
      ticks: {
        color: '#bdbdbd',
        callback: function(value) {
          if (value >= 1000000) {
            return 'R' + (value / 1000000).toFixed(1) + 'M';
          } else if (value >= 1000) {
            return 'R' + (value / 1000).toFixed(1) + 'k';
          }
          return 'R' + value;
        }
      },
     
      beginAtZero: true,
      // Optional: Add some padding for better visualization
      grace: '30%'
    }
  },
  maintainAspectRatio: false
};


const salesChartData = {
  labels: salesPerformanceData.monthlyData.map(item => item.month),
  datasets: [
    {
      label: 'Sales Revenue',
      data: salesPerformanceData.monthlyData.map(item => item.revenue),
      borderColor: 'rgba(123, 220, 181, 1)',
      backgroundColor: 'rgba(123, 220, 181, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: 'rgba(123, 220, 181, 1)',
      pointBorderColor: '#000',
      pointRadius: 4,
      pointHoverRadius: 6
    }
  ]
};

  const profitMarginChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#ffffff',
          font: {
            size: 12
          }
        }
      },
      title: {
        display: true,
        text: 'Profit Margin Trend',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'normal'
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        },
        ticks: {
          color: '#bdbdbd'
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        },
        ticks: {
          color: '#bdbdbd',
          callback: (value) => `${value}%`
        },
        min: 40,
        max: 80
      }
    },
    maintainAspectRatio: false
  };

  const profitMarginChartData = {
    labels: mockJewelryData.profitMargins.labels,
    datasets: [
      {
        label: 'Profit Margin %',
        data: mockJewelryData.profitMargins.data,
        borderColor: 'rgba(86, 171, 255, 1)',
        backgroundColor: 'rgba(86, 171, 255, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgba(86, 171, 255, 1)',
        pointBorderColor: '#000',
        pointRadius: 4,
        pointHoverRadius: 6
      }
    ]
  };

  // Materials chart options and data
  const materialsChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#ffffff',
          font: {
            size: 11
          },
          padding: 15
        }
      },
      title: {
        display: true,
        text: 'Sales by Material',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'normal'
        }
      }
    },
    maintainAspectRatio: false,
    cutout: '60%'
  };

  const materialsChartData = {
    labels: materialsData.map(item => item.material),
    datasets: [
      {
        label: 'Percentage Destribution',
        data: materialsData.map(item => parseFloat(item.percentageValue.replace(' %', ''))),
        backgroundColor: materialsData.map(item => materialColors[item.material]),
        borderColor: materialsData.map(item => materialBorderColors[item.material]),
        borderWidth: 2,
        hoverOffset: 15
      }
    ]
  };

  const categoryChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#ffffff',
          font: {
            size: 11
          },
          padding: 15
        }
      },
      title: {
        display: true,
        text: 'Sales by Category',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'normal'
        }
      }
    },
    maintainAspectRatio: false
  };


const categoryChartData = {
  labels: categoryData.map(item => item.category),
  datasets: [
    {
      label: 'Percentage of Sales',
      data: categoryData.map(item => parseFloat(item.value.replace(' %', ''))),
      backgroundColor: [
        'rgba(123, 220, 181, 0.8)',
        'rgba(86, 171, 255, 0.8)',
        'rgba(255, 125, 206, 0.8)',
        'rgba(255, 206, 86, 0.8)',
        'rgba(186, 104, 255, 0.8)',
        'rgba(255, 159, 64, 0.8)',
        'rgba(153, 102, 255, 0.8)',
        'rgba(75, 192, 192, 0.8)'
      ],
      borderColor: [
        'rgba(123, 220, 181, 1)',
        'rgba(86, 171, 255, 1)',
        'rgba(255, 125, 206, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(186, 104, 255, 1)',
        'rgba(255, 159, 64, 1)',
        'rgba(153, 102, 255, 1)',
        'rgba(75, 192, 192, 1)'
      ],
      borderWidth: 2,
      hoverOffset: 15
    }
  ]
};

  const topProductsChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Top Performing Products',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'normal'
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        },
        ticks: {
          color: '#bdbdbd'
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        },
        ticks: {
          color: '#bdbdbd',
          callback: (value) => `$${value/1000}k`
        }
      }
    },
    maintainAspectRatio: false
  };

  const topProductsChartData = {
    labels: mockJewelryData.topProducts.map(item => item.name),
    datasets: [
      {
        label: 'Revenue',
        data: mockJewelryData.topProducts.map(item => item.revenue),
        backgroundColor: 'rgba(123, 220, 181, 0.8)',
        borderColor: 'rgba(123, 220, 181, 1)',
        borderWidth: 1,
        borderRadius: 6,
        borderSkipped: false,
      }
    ]
  };

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div className="header-content">
          <h1>
            <Gem size={32} />
            Analytics
          </h1>
 
        </div>
        <div className="header-controls">
          <div className="time-filter">
            <select 
              value={timeFilter} 
              onChange={(e) => setTimeFilter(e.target.value)}
            >
              {Object.entries(timeFilterOptions).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>


      {/* Charts Section */}
      <div className="charts-grid">
 
        
        <div className="chart-card">
          <div className="chart-header">
            <h3>Sales by Material</h3>
            {bestMaterial && (
              <div className="best-material-badge">
                <Crown size={14} />
                <span>Best: {bestMaterial.material}</span>
              </div>
            )}
          </div>
          <div className="chart-container">
            {loading ? (
              <div className="chart-loading">Loading materials data...</div>
            ) : materialsData.length > 0 ? (
              <Doughnut options={materialsChartOptions} data={materialsChartData} />
            ) : (
              <div className="chart-no-data">No materials data available</div>
            )}
          </div>
          {bestMaterial && (
            <div className="material-stats">
              <div className="material-stat">
                <span className="label">Top Material:</span>
                <span className="value">{bestMaterial.material}</span>
              </div>
              <div className="material-stat">
                <span className="label">Revenue:</span>
                <span className="value">{bestMaterial.revenue}</span>
              </div>
              <div className="material-stat">
                <span className="label">Share:</span>
                <span className="value">{bestMaterial.percentageValue}</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="chart-card">
          <div className="chart-header">
            <h3>Sales by Category</h3>
          </div>
          <div className="chart-container">
            {loading ? (
              <div className="chart-loading">Loading category data...</div>
            ) : categoryData.length > 0 ? (
              <Pie options={categoryChartOptions} data={categoryChartData} />
            ) : (
              <div className="chart-no-data">No category data available</div>
            )}
          </div>
        </div>


        <div className="chart-card full-width">
          <div className="chart-header">
            <h3>Sales Performance</h3>

          </div>
          <div className="chart-container">
            <Line options={salesChartOptions} data={salesChartData} />
          </div>
        </div>
        
      <div className="chart-card full-width">
        <div className="chart-header">
          <h3>Performance Overview</h3>
          <div className="chart-actions">
            <select 
              value={timeFilter} 
              onChange={(e) => setTimeFilter(e.target.value)}
              className="time-selector"
            >
              {Object.entries(timeFilterOptions).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <div className="comparison-toggle">
              <label>Compare with previous period</label>
              <input 
                type="checkbox" 
                checked={comparePrevious} 
                onChange={(e) => setComparePrevious(e.target.checked)} 
              />
            </div>
          </div>
        </div>
        <div className="metrics-tabs">
          <button 
            className={activeMetric === 'revenue' ? 'active' : ''}
            onClick={() => setActiveMetric('revenue')}
          >
            Revenue
          </button>
          <button 
            className={activeMetric === 'orders' ? 'active' : ''}
            onClick={() => setActiveMetric('orders')}
          >
            Orders
          </button>
          <button 
            className={activeMetric === 'profit' ? 'active' : ''}
            onClick={() => setActiveMetric('profit')}
          >
            Profit Margin
          </button>
          <button 
            className={activeMetric === 'average' ? 'active' : ''}
            onClick={() => setActiveMetric('average')}
          >
            Average Order Value
          </button>
        </div>
        <div className="chart-container">
          {loading && activeMetric === 'orders' ? (
            <div className="chart-loading">Loading orders data...</div>
          ) : (
            <Line 
              options={performanceChartOptions} 
              data={getPerformanceChartData()} 
            />
          )}
        </div>
        {ordersData && activeMetric === 'orders' && (
          <div className="metrics-summary">
            <div className="metric-summary">
              <span className="label">Total Orders</span>
              <span className="value">{ordersData.summary.totalCurrent}</span>
              <span className={`change ${ordersData.summary.growthRate > 0 ? 'positive' : 'negative'}`}>
                {ordersData.summary.growthRate > 0 ? '+' : ''}{ordersData.summary.growthRate}%
              </span>
            </div>
            <div className="metric-summary">
              <span className="label">Previous Period</span>
              <span className="value">{ordersData.summary.totalPrevious}</span>
            </div>
            <div className="metric-summary">
              <span className="label">Average Orders</span>
              <span className="value">{ordersData.summary.averageCurrent}</span>
            </div>
            <div className="metric-summary">
              <span className="label">Avg Previous</span>
              <span className="value">{ordersData.summary.averagePrevious}</span>
            </div>
          </div>
        )}
      </div>


        
      </div>

      {/* Additional Data Sections */}
      <div className="data-grid">
        <div className="data-card">
          <div className="data-header">
            <h3>Best Selling Sale Items</h3>
          
          </div>
          <div className="data-content">
            {saleProducts.length > 0 ? (
              saleProducts.map(item => (
                <div key={item.id} className="sale-item">
                  <div className="sale-image">
                    <img 
                      src={item.imageUrl} 
                      alt={item.name}
                      onError={(e) => {
                        e.target.src = '/images/placeholder-product.jpg';
                      }}
                    />
                  </div>
                  <div className="sale-info">
                    <h4>{item.name}</h4>
                    <span className="material-tag">{item.material}</span>
                  </div>
                  <div className="sale-pricing">
                    <div className="price-comparison">
                      <span className="original-price">{item.originalPrice}</span>
                      <span className="sale-price">{item.salePrice}</span>
                    </div>
                    <div className="sale-stats">
                      <span className="discount">-{item.percentage}</span>
                      <span className="units-sold">{item.saleVolume} sold</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-data">No sale items available</div>
            )}
          </div>
        </div>





      <div className="data-card">
          <div className="data-header">
            <h3>
              <ThumbsDown size={16} style={{ marginRight: '8px' }} />
              Worst Selling Sale Items
            </h3>
           
          </div>
          <div className="data-content">
            {worstSaleProducts.length > 0 ? (
              worstSaleProducts.map(item => (
                <div key={item.id} className="sale-item">
                  <div className="sale-image">
                    <img 
                      src={item.imageUrl} 
                      alt={item.name}
                      onError={(e) => {
                        e.target.src = '/images/placeholder-product.jpg';
                      }}
                    />
                  </div>
                  <div className="sale-info">
                    <h4>{item.name}</h4>
                    <span className="material-tag">{item.material}</span>
                  </div>
                  <div className="sale-pricing">
                    <div className="price-comparison">
                      <span className="original-price">{item.originalPrice}</span>
                      <span className="sale-price">{item.salePrice}</span>
                    </div>
                    <div className="sale-stats">
                      <span className="discount">-{item.percentage}</span>
                      <span className="units-sold">{item.saleVolume} sold</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-data">No worst sale items available</div>
            )}
          </div>
        </div>


      </div>
    </div>
  );
};

export default Analytics;