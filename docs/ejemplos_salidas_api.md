api/v1/info
{
	"authentication": {
		"methods": [
			{
				"format": "Bearer YOUR_API_KEY o simplemente YOUR_API_KEY",
				"location": "header",
				"name": "Authorization"
			},
			{
				"format": "?api_key=YOUR_API_KEY",
				"location": "query_param",
				"name": "api_key"
			}
		],
		"note": "Los endpoints /health, / y /api/v1/info no requieren autenticación",
		"type": "API Key"
	},
	"data_mode": "real",
	"description": "API para el análisis y puntuación de activos financieros",
	"endpoints": [
		{
			"description": "Analiza un activo y devuelve su puntuación",
			"method": "POST",
			"path": "/api/v1/analyze",
			"requires_auth": true
		},
		{
			"description": "Obtiene datos históricos de un activo",
			"method": "POST",
			"path": "/api/v1/historical",
			"requires_auth": true
		},
		{
			"description": "Calcula indicadores técnicos para un activo",
			"method": "POST",
			"path": "/api/v1/indicators",
			"requires_auth": true
		},
		{
			"description": "Compara varios activos",
			"method": "POST",
			"path": "/api/v1/compare",
			"requires_auth": true
		},
		{
			"description": "Obtiene el estado de los proveedores de datos",
			"method": "GET",
			"path": "/api/v1/providers/status",
			"requires_auth": true
		},
		{
			"description": "Obtiene métricas del sistema",
			"method": "GET",
			"path": "/api/v1/metrics/system",
			"requires_auth": true
		},
		{
			"description": "Obtiene métricas sobre la reconciliación de datos",
			"method": "GET",
			"path": "/api/v1/metrics/reconciliation",
			"requires_auth": true
		},
		{
			"description": "Obtiene métricas sobre la calidad de los datos",
			"method": "GET",
			"path": "/api/v1/metrics/data_quality",
			"requires_auth": true
		},
		{
			"description": "Devuelve información sobre la API",
			"method": "GET",
			"path": "/api/v1/info",
			"requires_auth": false
		},
		{
			"description": "Verifica el estado de salud de la API",
			"method": "GET",
			"path": "/health",
			"requires_auth": false
		}
	],
	"name": "inBestia API",
	"version": "0.1.0"
}

/health 
inBestia API funcionando correctamente

api/v1/providers/status
[
	{
		"name": "Alpha Vantage",
		"type_code": "AlphaVantage",
		"available": true,
		"active": true,
		"rate_limit_remaining": null,
		"rate_limit_reset": null,
		"response_time_ms": 856
	},
	{
		"name": "Yahoo Finance",
		"type_code": "YahooFinance",
		"available": true,
		"active": true,
		"rate_limit_remaining": null,
		"rate_limit_reset": null,
		"response_time_ms": 1158
	},
	{
		"name": "finnhub",
		"type_code": "Finnhub",
		"available": true,
		"active": true,
		"rate_limit_remaining": null,
		"rate_limit_reset": null,
		"response_time_ms": 375
	},
	{
		"name": "fmp",
		"type_code": "FMP",
		"available": true,
		"active": true,
		"rate_limit_remaining": null,
		"rate_limit_reset": null,
		"response_time_ms": 756
	}
]

api/v1/metrics/reconciliation
[
	{
		"symbol": "AAPL",
		"timeframe": "daily",
		"total_records": 1000,
		"inconsistencies": 5,
		"completed_at": "2025-04-25T17:28:04.234336+00:00"
	},
	{
		"symbol": "MSFT",
		"timeframe": "daily",
		"total_records": 950,
		"inconsistencies": 3,
		"completed_at": "2025-04-25T17:28:04.234344+00:00"
	},
	{
		"symbol": "GOOG",
		"timeframe": "daily",
		"total_records": 900,
		"inconsistencies": 2,
		"completed_at": "2025-04-25T17:28:04.234346+00:00"
	}
]

api/v1/metrics/data_quality
{
	"providers": [
		{
			"name": "Alpha Vantage",
			"type_code": "alpha_vantage",
			"metrics": {
				"completeness": 0.95,
				"consistency": 0.98,
				"accuracy": 0.97,
				"timeliness": 0.99
			}
		},
		{
			"name": "Polygon",
			"type_code": "polygon",
			"metrics": {
				"completeness": 0.98,
				"consistency": 0.97,
				"accuracy": 0.99,
				"timeliness": 0.98
			}
		}
	],
	"symbols_coverage": [
		{
			"symbol": "AAPL",
			"coverage": {
				"polygon": 0.98,
				"alpha_vantage": 0.95
			}
		},
		{
			"symbol": "MSFT",
			"coverage": {
				"polygon": 0.98,
				"alpha_vantage": 0.95
			}
		},
		{
			"symbol": "GOOG",
			"coverage": {
				"alpha_vantage": 0.95,
				"polygon": 0.98
			}
		},
		{
			"symbol": "AMZN",
			"coverage": {
				"polygon": 0.98,
				"alpha_vantage": 0.95
			}
		},
		{
			"symbol": "TSLA",
			"coverage": {
				"alpha_vantage": 0.95,
				"polygon": 0.98
			}
		}
	]
}

api/v1/metrics/system
{
	"cpu_usage": 25.5,
	"memory_usage": 45.2,
	"database_connections": 10,
	"cache_hit_ratio": 0.85,
	"active_requests": 5
}

api/v1/historical
body: {"symbol": "BTC", "timeframe": "daily", "limit": 20}
{
	"symbol": "BTC",
	"timeframe": "1d",
	"data": [
		{
			"timestamp": 1737124200,
			"open": 45.59000015258789,
			"high": 47.03900146484375,
			"low": 45.400001525878906,
			"close": 46.43000030517578,
			"volume": 1593100
		},
		{
			"timestamp": 1737469800,
			"open": 46.63999938964844,
			"high": 47.58000183105469,
			"low": 45.54199981689453,
			"close": 47.08000183105469,
			"volume": 1616700
		},
		{
			"timestamp": 1737556200,
			"open": 46.38999938964844,
			"high": 46.61000061035156,
			"low": 45.779998779296875,
			"close": 46.2599983215332,
			"volume": 1286700
		},
		{
			"timestamp": 1737642600,
			"open": 45.400001525878906,
			"high": 47.38999938964844,
			"low": 45.34000015258789,
			"close": 45.810001373291016,
			"volume": 2903800
		},
		{
			"timestamp": 1737729000,
			"open": 46.709999084472656,
			"high": 47.560001373291016,
			"low": 46.41999816894531,
			"close": 46.5099983215332,
			"volume": 1109300
		},
		{
			"timestamp": 1737988200,
			"open": 44.65999984741211,
			"high": 45.34000015258789,
			"low": 43.7599983215332,
			"close": 44.91999816894531,
			"volume": 1749700
		},
		{
			"timestamp": 1738074600,
			"open": 45.470001220703125,
			"high": 45.9900016784668,
			"low": 44.83000183105469,
			"close": 44.869998931884766,
			"volume": 752700
		},
		{
			"timestamp": 1738161000,
			"open": 45.290000915527344,
			"high": 46.4900016784668,
			"low": 44.91999816894531,
			"close": 46.22999954223633,
			"volume": 909400
		},
		{
			"timestamp": 1738247400,
			"open": 46.52000045776367,
			"high": 47.22999954223633,
			"low": 46.430999755859375,
			"close": 46.540000915527344,
			"volume": 729600
		},
		{
			"timestamp": 1738333800,
			"open": 46.439998626708984,
			"high": 47.029998779296875,
			"low": 44.959999084472656,
			"close": 45.0099983215332,
			"volume": 1285600
		},
		{
			"timestamp": 1738593000,
			"open": 42,
			"high": 45.279998779296875,
			"low": 41.86100006103515,
			"close": 44.86000061035156,
			"volume": 2449200
		},
		{
			"timestamp": 1738679400,
			"open": 44.029998779296875,
			"high": 44.724998474121094,
			"low": 43.45000076293945,
			"close": 43.77000045776367,
			"volume": 1358600
		},
		{
			"timestamp": 1738765800,
			"open": 43.77000045776367,
			"high": 43.970001220703125,
			"low": 42.77299880981445,
			"close": 43.13999938964844,
			"volume": 789300
		},
		{
			"timestamp": 1738852200,
			"open": 43.59000015258789,
			"high": 43.869998931884766,
			"low": 42.40999984741211,
			"close": 42.959999084472656,
			"volume": 862800
		},
		{
			"timestamp": 1738938600,
			"open": 44.209999084472656,
			"high": 44.439998626708984,
			"low": 42.380001068115234,
			"close": 42.41999816894531,
			"volume": 988300
		},
		{
			"timestamp": 1739197800,
			"open": 43.290000915527344,
			"high": 43.444000244140625,
			"low": 42.93000030517578,
			"close": 43.18000030517578,
			"volume": 577600
		},
		{
			"timestamp": 1739284200,
			"open": 42.939998626708984,
			"high": 43.13999938964844,
			"low": 42.02000045776367,
			"close": 42.22999954223633,
			"volume": 841200
		},
		{
			"timestamp": 1739370600,
			"open": 41.97999954223633,
			"high": 43.290000915527344,
			"low": 41.880001068115234,
			"close": 42.9900016784668,
			"volume": 991400
		},
		{
			"timestamp": 1739457000,
			"open": 42.529998779296875,
			"high": 42.75,
			"low": 42.20000076293945,
			"close": 42.65999984741211,
			"volume": 502100
		},
		{
			"timestamp": 1739543400,
			"open": 42.84000015258789,
			"high": 43.88999938964844,
			"low": 42.68000030517578,
			"close": 43.11000061035156,
			"volume": 782100
		}
	]
}

api/v1/analyze
body: {"symbol": "GOOG", "timeframe": "daily", "include_fundamental": true}
{
	"symbol": "GOOG",
	"timeframe": "1d",
	"score": 7.084639375060488,
	"technical_score": 7.424398958434146,
	"fundamental_score": 6.574999999999999,
	"trend_score": 6.3958613875519505,
	"momentum_score": 9.590006103515634,
	"volatility_score": 7.387436361038633,
	"volume_score": 6.554293373521641,
	"suggested_operation": "Compra",
	"explanation": "El análisis técnico muestra fortaleza con una puntuación de 7.4. El análisis fundamental indica solidez con una puntuación de 6.6."
}

api/v1/indicators
body: {"symbol": "GOOG", "timeframe": "daily", "include_fundamental": true}
body: {
  "symbol": "ETH",
  "timeframe": "daily",
  "indicators": [
    "macd",
    "rsi",
    "bollinger",
    "adx",
    "stochastic",
    "atr",
    "obv",
    "cci",
    "acc_dist",
    "ema",
    "sma"
  ]
}
{
	"symbol": "ETH",
	"timeframe": "1d",
	"indicators": {
		"acc_dist": [
            	-45706096.21359138
		],
		"adx": {
			"adx": [
				0,
        26.470183890880115
        ],
        "minus_di": [
            0,
        11.827622110370141
			],
			"plus_di": [
				0,
        	20.67473487247593
			]
		},
		"atr": [
			0,
        0.6571525453105931
		],
		"bollinger": {
			"lower": [
				0,
                	15.256651599897014
			],
			"middle": [
				0,
            16.703000034332273
			],
			"upper": [
				0,
        18.14934846876753
			]
		},
		"cci": [
			0,
        	95.3556909315726
		],
		"ema": [
			0,
        16.76632151466498
		],
		"macd": {
			"histogram": [
				0,
        0.07417881843723323
			],
			"macd_line": [
				0,
        0.3664558636203914
			],
			"signal_line": [
				0,
        0.29227704518315817
			]
		},
		"obv": [
			20130151,
        -96558718
		],
		"rsi": [
			0,
        63.54395513425861
		],
		"sma": [
			0,
        16.703000034332273
		],
		"stochastic": {
			"d": [
				0,
        79.78400250039509
			],
			"k": [
				0,
        	77.1144159919968
			]
		}
	}
}

api/v1/compare
body: {"symbols": ["AAPL", "MSFT", "TSLS"], "timeframe": "daily", "include_fundamental": true}

{
	"timeframe": "1d",
	"results": [
		{
			"symbol": "AAPL",
			"score": 7.147818894434264,
			"technical_score": 7.729698157390442,
			"fundamental_score": 6.275,
			"strengths": [
				"Tendencia favorable",
				"Momento positivo",
				"Volatilidad controlada",
				"Volumen significativo"
			],
			"weaknesses": [],
			"suggested_operation": "Compra",
			"rank": 1
		},
		{
			"symbol": "MSFT",
			"score": 6.619198331154923,
			"technical_score": 6.773663885258204,
			"fundamental_score": 6.3875,
			"strengths": [
				"Tendencia favorable",
				"Momento positivo",
				"Volatilidad controlada"
			],
			"weaknesses": [
				"Bajo volumen"
			],
			"suggested_operation": "Compra",
			"rank": 2
		},
		{
			"symbol": "TSLS",
			"score": 3.7841404170780404,
			"technical_score": 1.7652340284634018,
			"fundamental_score": 6.812499999999999,
			"strengths": [],
			"weaknesses": [
				"Tendencia desfavorable",
				"Momento negativo",
				"Alta volatilidad",
				"Bajo volumen"
			],
			"suggested_operation": "Venta",
			"rank": 3
		}
	]
}