import express from 'express'
import {MongoClient, ObjectId } from 'mongodb';
//import path from 'path'
const app =express();
//const publicPath = path.resolve('public')
app.use(express.static('public'));

app.set("view engine",'ejs')
const dbName = "node-project";
const collectionName="todo"
const url="mongodb://localhost:27017"
const client=new MongoClient(url)
 const connection = async()=>{
    const connect=await client.connect();
    return await connect.db(dbName)
 }
 app.use(express.urlencoded({extended:false}));




app.get("/",async(req,resp)=>{
    const db= await connection();
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();
    console.log(result);
    
    resp.render("list", {result})
})
app.get("/add",(req,resp)=>{
    resp.render("add")
})
app.get("/update",(req,resp)=>{
    resp.render("update")
})
app.post("/update",(req,resp)=>{
    resp.redirect("/")
})
app.post("/add",async (req,resp)=>{
    const db =  await connection();
    const collection=db.collection(collectionName);
    const result= await collection.insertOne(req.body);
    if(result.insertId){
        resp.redirect("/")
    }
    else{
        resp.redirect("/add")
    }
    
})
app.get("/delete/:id",async (req,resp)=>{
    try{
    const db =  await connection();
    const collection=db.collection(collectionName);
    const result=  await collection.deleteOne({
        _id: new ObjectId(req.params.id)});
    //console.log(result);
    
        resp.redirect("/")}
    
    catch(error){
        console.log('error',error);
        resp.send(error.message);
    }
});
app.get("/update/:id",async (req,resp)=>{
    const db =  await connection();
    const collection=db.collection(collectionName);
    const result= await collection.findOne({_id:new ObjectId(req.params.id)});
    console.log(result);
    if(result){
        resp.render("update",{result})
    }
    else{
        resp.send("some error")
    }
    
})
app.post("/update/:id",async (req,resp)=>{
    const db =  await connection();
    const collection=db.collection(collectionName);
    const filter ={_id:new ObjectId(req.params.id)};
    const updatedData={$set:{title:req.body.title,description:req.body.description}}
    const result= await collection.updateOne(filter,updatedData);
    
    if(result){
        resp.redirect("/")
    }
    else{
        resp.send("some error")
    }
    
})
app.post("/multi-delete",async (req,resp)=>{
    const db =  await connection();
    const collection = db.collection(collectionName);
    let selectedTask=undefined;
    if(Array.isArray(req.body.selectedTask)){
        selectedTask = req.body.selectedTask.map((id)=>new ObjectId(id))}
        else{
            selectedTask= [new ObjectId(req.body.selectedTask)]
        }
    // const selectedTask= req.body.selectedTask.map((id)=> new ObjectId(id));
    const result = await collection.deleteMany({_id:{$in:selectedTask}})

   
    
    

    
    if(result){
        resp.redirect("/")
    }
    else{
       resp.send("some error")
    }
    
    
    
})










app.listen(3400)
