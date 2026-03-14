const cl = console.log;

const productContainer = document.getElementById('productContainer')
const productForm = document.getElementById('productForm')
const title = document.getElementById('title')
const image = document.getElementById('image')
const description = document.getElementById('description')
const category = document.getElementById('category')
const price = document.getElementById('price')
const rating = document.getElementById('rating')
const userId = document.getElementById('userId')
const addBtn = document.getElementById('addBtn')
const updateBtn = document.getElementById('updateBtn')

const BASE_URL = "https://dummyjson.com";
const PRODUCT_URL = `${BASE_URL}/products`;

const snackBar = (msg, icon) =>{
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 2000,
        showConfirmButton:false
    })
}

function CreateProductCards(res){

    let result = ""

    res.products.reverse().forEach(product =>{

        result += `
        <div class="col-md-4 mb-4" id="${product.id}">
          <div class="card h-100 mt-5">

            <img src="${product.images[0]}" class="card-img-top">

            <div class="card-body">
              <h3 class="card-title">${product.title}</h3>
              <p class="para">${product.description}</p>
              <h6 class="head">${product.category}</h6>

              <div class="d-flex justify-content-between">
                <h5 class="heading">$${product.price}</h5>
                <p>⭐ ${product.rating}</p>
              </div>
            </div>

            <div class="card-footer d-flex justify-content-between">
              <button class="btn btn-primary" onclick="onEdit(this)">Edit</button>
              <button class="btn btn-danger" onclick="onRemove(this)">Remove</button>
            </div>

          </div>
        </div>
        `
    })

    productContainer.innerHTML = result
}

function MakeApiCall(method, url, body, cb){

    let xhr = new XMLHttpRequest()

    xhr.open(method, url)
    xhr.send(body)

    xhr.onload = function(){

        if(xhr.status >=200 && xhr.status <300){

            let res = JSON.parse(xhr.response)

            if(method === "POST"){

                let obj = {...JSON.parse(body), ...res}

                CreateSingleProductCard(obj)

                snackBar("Product Added Successfully","success")

                productForm.reset()

                return
            }

            if(method === "PATCH"){

                let obj = {...JSON.parse(body), ...res}

                cb(obj)

                snackBar("Product Updated Successfully","success")

                return
            }

            if(method === "DELETE"){
                cb()
                snackBar("Product Removed Successfully","success")
                return
            }

            cb(res)

        }else{
            snackBar("Something Went Wrong","error")
        }
    }
}

MakeApiCall("GET", PRODUCT_URL, null, CreateProductCards)

function OnSubEve(e){
    e.preventDefault()

    let obj = {
        title: title.value,
        images: [image.value],
        description: description.value,
        category: category.value,
        price: price.value,
        rating: rating.value,
        userId: userId.value
    }

    MakeApiCall("POST", `${PRODUCT_URL}/add`, JSON.stringify(obj))
}

function CreateSingleProductCard(obj){

    let col = document.createElement('div')

    col.className = "col-md-4 mb-4 "
    col.id = obj.id

    col.innerHTML = `
      <div class="card h-100 mt-5">

        <img src="${obj.images[0]}" class="card-img-top">

        <div class="card-body">
          <h3 class="card-title">${obj.title}</h3>
          <p class="para">${obj.description}</p>
          <h6 class="head">${obj.category}</h6>

          <div class="d-flex justify-content-between">
            <h5 class="heading">$${obj.price}</h5>
            <p>⭐ ${obj.rating}</p>
          </div>
        </div>

        <div class="card-footer d-flex justify-content-between">
          <button class="btn btn-primary" onclick="onEdit(this)">Edit</button>
          <button class="btn btn-danger" onclick="onRemove(this)">Remove</button>
        </div>

      </div>
    `

    productContainer.prepend(col)
}

function onEdit(ele){

    let EDIT_ID = ele.closest('.col-md-4').id

    localStorage.setItem("EDIT_ID", EDIT_ID)

    let EDIT_URL = `${BASE_URL}/products/${EDIT_ID}`

    MakeApiCall("GET", EDIT_URL, null, PatchDataInForm)
}

function PatchDataInForm(obj){

    title.value = obj.title
    image.value = obj.images[0]
    description.value = obj.description
    category.value = obj.category
    price.value = obj.price
    rating.value = obj.rating

    addBtn.classList.add("d-none")
    updateBtn.classList.remove("d-none")
}

function onUpdateBtn(){

    let id = localStorage.getItem("EDIT_ID")

    let obj = {
        title: title.value,
        images: [image.value],
        description: description.value,
        category: category.value,
        price: price.value,
        rating: rating.value,
        userId: userId.value
    }

    let url = `${BASE_URL}/products/${id}`

    MakeApiCall("PATCH", url, JSON.stringify(obj), UpdateCard)
}

function UpdateCard(obj){

    let id = localStorage.getItem("EDIT_ID")

    let col = document.getElementById(id)

    col.querySelector(".card-title").innerText = obj.title
    col.querySelector("img").src = obj.images[0]
    col.querySelector(".para").innerText = obj.description
    col.querySelector(".head").innerText = obj.category
    col.querySelector(".heading").innerText = `$${obj.price}`
    col.querySelector(".card-body p:last-child").innerText = `⭐ ${obj.rating}`

    productForm.reset()

    updateBtn.classList.add("d-none")
    addBtn.classList.remove("d-none")
}

function onRemove(ele){

    let id = ele.closest('.col-md-4').id

    Swal.fire({
        title:`Remove Product ${id}?`,
        icon:"warning",
        showCancelButton:true,
        confirmButtonText:"Remove"
    }).then(res =>{

        if(res.isConfirmed){

            localStorage.setItem("REMOVE_ID", id)

            let url = `${BASE_URL}/products/${id}`

            MakeApiCall("DELETE", url, null, removeCard)
        }
    })
}

function removeCard(){

    let id = localStorage.getItem("REMOVE_ID")

    document.getElementById(id).remove()
}

productForm.addEventListener("submit", OnSubEve)
updateBtn.addEventListener("click", onUpdateBtn)