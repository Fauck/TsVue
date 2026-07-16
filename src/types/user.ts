// 對應 https://jsonplaceholder.typicode.com/users 回傳的資料結構
// 這個 API 回傳的是巢狀物件（address 裡面又有 geo，company 是另一個物件），
// 所以我們把每一層都拆成獨立的 interface，方便閱讀與重複使用。

// 地理座標
export interface Geo {
  lat: string
  lng: string
}

// 地址資訊
export interface Address {
  street: string
  suite: string
  city: string
  zipcode: string
  geo: Geo
}

// 任職公司資訊
export interface Company {
  name: string
  catchPhrase: string
  bs: string
}

// 單一使用者的完整資料結構
export interface User {
  id: number
  name: string
  username: string
  email: string
  address: Address
  phone: string
  website: string
  company: Company
}
