export function getBaseURL() {
    return __ENV.BASE_URL || 'http://localhost:3000'   
}

export default getBaseURL