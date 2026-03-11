import type { Model } from './types'

const creditRiskYaml = `modelName: CreditRiskModel
version: "1.0"

params:
  - name: age
    label: Age
    type: number
    required: true
    validation:
      min: 18
      max: 100

  - name: income
    label: Income
    type: number
    validation:
      min: 0

  - name: country
    label: Country
    type: select
    options:
      - US
      - India
      - UK

  - name: state
    label: State
    type: text
    visibleIf:
      field: country
      equals: US
`

const marketPredictionYaml = `modelName: MarketPrediction
version: "2.1"

params:
  - name: ticker
    label: Stock Ticker
    type: text
    required: true

  - name: horizonDays
    label: Prediction Horizon
    type: number
    validation:
      min: 1
      max: 365

  - name: includeSentiment
    label: Include News Sentiment
    type: boolean

  - name: sentimentSources
    label: Sentiment Sources
    type: multi-select
    options:
      - Twitter
      - Reddit
      - News
    visibleIf:
      field: includeSentiment
      equals: true
`

const customerChurnYaml = `modelName: CustomerChurn
version: "1.0"

params:
  - name: customerId
    label: Customer ID
    type: text
    required: true

  - name: accountAge
    label: Account Age (months)
    type: number
    validation:
      min: 0

  - name: subscriptionType
    label: Subscription Type
    type: select
    options:
      - Basic
      - Premium
      - Enterprise

  - name: lastActiveDate
    label: Last Active Date
    type: date

  - name: includeInteractions
    label: Include Interaction History
    type: boolean

  - name: interactionTypes
    label: Interaction Types
    type: multi-select
    options:
      - Support Tickets
      - Feature Usage
      - Billing Events
    visibleIf:
      field: includeInteractions
      equals: true

  - name: notes
    label: Additional Notes
    type: multiline
`

export const demoModels: Model[] = [
  {
    id: 'credit-risk-model',
    name: 'CreditRiskModel',
    description: 'Evaluates credit risk based on demographic and financial factors',
    versions: [
      {
        version: '1.0',
        configYaml: creditRiskYaml,
      },
    ],
  },
  {
    id: 'market-prediction-model',
    name: 'MarketPrediction',
    description: 'Predicts market trends using historical data and sentiment analysis',
    versions: [
      {
        version: '2.1',
        configYaml: marketPredictionYaml,
      },
    ],
  },
  {
    id: 'customer-churn-model',
    name: 'CustomerChurn',
    description: 'Predicts customer churn probability based on engagement metrics',
    versions: [
      {
        version: '1.0',
        configYaml: customerChurnYaml,
      },
    ],
  },
]
