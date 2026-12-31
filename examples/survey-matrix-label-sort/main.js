import { Model, renderSurvey } from 'survey-js-ui'
import 'survey-core/survey-core.css'
import { attachOrdering } from './ordering.js'

const choices = [
  { value: 1, text: 'Wrapping' },
  { value: 2, text: 'Express delivery' },
]
const rows = [
  { customer: 'Oak', extras: [1], options: [2] },
  { customer: 'Elm', extras: [2], options: [1] },
  { customer: 'Fir', extras: [2, 1], options: [] },
  { customer: 'Ash', extras: [], options: [2, 1] },
]
const survey = new Model({
  showNavigationButtons: false,
  showQuestionNumbers: 'off',
  elements: [{
    name: 'orders', type: 'matrixdynamic', title: 'Orders',
    allowSort: true, readOnly: true, pageSize: 2,
    columns: [
      { name: 'customer', title: 'Customer', cellType: 'text' },
      { name: 'extras', title: 'Extras', cellType: 'tagbox', choices },
      { name: 'options', title: 'Options', cellType: 'checkbox', choices },
    ],
  }],
})
const matrix = survey.getQuestionByName('orders')
attachOrdering(matrix, rows, document.querySelector('nav'), request => {
  document.querySelector('output').textContent = JSON.stringify({ request, rows })
})
renderSurvey(survey, document.querySelector('main'))
