import { sql } from "../config/db.js";

export  const getAllProducts=async(req,res)=> { 
    try {
        const products= await sql`
        SELECT * FROM products
        ORDER BY created_at DESC
        `
        res.status(200).json({success:true, data:products});
        console.log("Fetched Products",products);

    } catch (error) {
        console.log(error);
    }
 }
export const createProduct=async(req,res)=> { 
    const {name,image,price}=req.body;
    if(!name || !image || !price){
        return res.status(400).json({success:false, message:"Please provide all the details"})
    } 
    try {
        const newProduct= await sql`
            INSERT INTO products (name, image, price) 
            VALUES (${name}, ${image}, ${price}) 
            RETURNING *
        `
        console.log("Created New Product",newProduct);
        res.status(201).json({success:true, data:newProduct[0]});


    } catch (error) {
        console.log(error);
        res.status(500).json({success:false, message:"Internal Server Error"})
    }
      
 }
export const getProduct=async(req,res)=> { 
    const {id}=req.params;
    try {
        const product= await sql`
        SELECT * FROM products
        WHERE id=${id}
        `
        if(product.length===0){
            return res.status(404).json({success:false, message:"Product Not Found"})
        }
        res.status(200).json({success:true, data:product[0]});
        console.log("Fetched Product",product);
    } catch (error) {
        console.log("Error in get Product Function: ",error);
        res.status(500).json({success:false, message:"Internal Server Error"})
    }
 }
export const updateProduct=async(req,res)=> {
    const {id}=req.params;
    const {name,image,price}=req.body;
    try {
        const updatedProduct= await sql`
        UPDATE products
        SET name=${name}, image=${image}, price=${price}
        WHERE id=${id}
        RETURNING *
        `
        if(updatedProduct.length===0){
            return res.status(404).json({success:false, message:"Product Not Found"})
        }
        res.status(200).json({success:true, data:updatedProduct[0]});
        console.log("Updated Product",updatedProduct);

    } catch (error) {
        console.log("Error in update Product Function: ",error);
        res.status(500).json({success:false, message:"Internal Server Error"})
    }
    
  }
export const deleteProduct=async(req,res)=>{ 
    const {id}=req.params; 
    try {
        const deletedProduct= await sql`
        DELETE FROM products WHERE id=${id} RETURNING * `
        
        if(deletedProduct.length===0){
            return res.status(404).json({success:false, message:"Product Not Found"})
        }
        res.status(200).json({success:true, data:deletedProduct[0]});
        console.log("Deleted Product",deletedProduct);

    }
    catch (error) {
        console.log("Error in delete Product Function: ",error);
        res.status(500).json({success:false, message:"Internal Server Error"})
    }
  }
