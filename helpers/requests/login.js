import http from 'k6/http'
import getBaseUrl from '../../utils/variables.js'
const login = JSON.parse(open('../../fixtures/usuario.json'))

export default function getToken(){
    const url = getBaseUrl() + '/auth/login'
    
    const payload = JSON.stringify(login)

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    }

    const response = http.post(url, payload, params)
    return response.json('token')
}