import http from "k6/http"
import exec from "k6/execution"
import { sleep, check } from "k6"
import { Trend, Counter, Rate, Gauge  } from 'k6/metrics'
import { SharedArray } from 'k6/data'
import getBaseURL from '../utils/variables.js'
import getToken from '../helpers/requests/login.js'


const postProductsDuration = new Trend('post_products_duration')
const postProductsReqs = new Counter('post_products_reqs')
const postProductsFailed = new Rate('post_products_failed')
const postProductsLastBodyLength = new Gauge('post_products_last_body_failed')

const products = new SharedArray('products', () => JSON.parse(open('../fixtures/products.json')))

export function setup(){
    let resLogin = getToken()
    return resLogin    
}

export const options = {
    scenarios: {
        const_arrival_rate: {
            executor: 'constant-arrival-rate',
            duration: '20s',
            rate: 10,
            timeUnit: '1s',
            preAllocatedVUs: 2,
            maxVUs: 3
        }
    }
}

export default function(data){    
    let resProducts = http.post(
        `${getBaseURL()}/products`,
        JSON.stringify({
            name: products[Math.floor(Math.random() * products.length)].name + `${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}`,
            description: products[Math.floor(Math.random() * products.length)].description,
            categoryId: products[Math.floor(Math.random() * products.length)].categoryId,
            price: products[Math.floor(Math.random() * products.length)].price,
            stock: products[Math.floor(Math.random() * products.length)].stock
        }),
        {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${data}`
            }
        })
    check(resProducts, {
        '/post Products - o status deve ser 201': (r) => r.status === 201,
        '/post Products - o tempo de resposta deve ser < 400ms': (r) => r.timings.duration < 400
    })
    sleep(1)
    postProductsDuration.add(resProducts.timings.duration)
    postProductsReqs.add(1)
    postProductsFailed.add(resProducts.status < 201 || resProducts.status >= 400)
    postProductsLastBodyLength.add(resProducts.body.length)
}