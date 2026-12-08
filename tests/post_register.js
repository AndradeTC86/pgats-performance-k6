import http from "k6/http"
import { sleep, check } from "k6"
import { Faker } from 'k6/x/faker'
import getBaseURL from '../utils/variables.js'

const faker = new Faker()

export const options = {
    thresholds: {
        http_req_duration: ['avg<400'],
        http_req_failed: ['rate<0.01'],
    },
    scenarios: {
        ramp_vu: {
            executor: 'ramping-vus',
            stages: [
                { duration: '5s', target: 10 },
                { duration: '10s', target: 10 },
                { duration: '5s', target: 0 },
            ],
        },
    }, 
}

export default function() {
    let res = http.post(
    `${getBaseURL()}/auth/register`,
    JSON.stringify({
        name: faker.person.firstName() + faker.person.middleName() + faker.person.lastName(),
        email: faker.person.email(),
        password: "123456",
    }),
    {
        headers: {
            'Content-Type': 'application/json',
        },
    },
    )
    check(res, {
        "/post register - O status code deve ser 201": (res) => res.status === 201,
        "/post register - O tempo de duração deve ser < 400ms": (res) => res.timings.duration < 400,
    })
    sleep(1)
}
