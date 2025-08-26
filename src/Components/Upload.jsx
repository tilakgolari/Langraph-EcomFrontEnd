import React, { useState } from 'react'

const Upload = () => {

    const [file,setFile]=useState(null);
    const [results,setResults]=useState([]);
    const [loading,setLoading]=useState(false);



    const handleFileChange=(e)=>{
        setFile(e.target.files[0])
    }


    const handleSearch=async()=>{
          if (!file) {
      alert("Please select an image");
      return;
    }

        const formData=new FormData();
        formData.append("upload_img",file)

        setLoading(true);

        try{
            const res=await fetch("http://localhost:8000/search_by_image",{
                    method:"POST",
                    body:formData,
            });

            if (!res.ok) throw new Error("Search failed");

            const data=await res.json();
            const urls=data.matched_ids.map(
                (id)=> `http://localhost:8000/image/${id}`
            )
            setResults(urls);
            console.log(urls)

        } catch(err){
         
            console.error(err);
            alert("Error searching images");
        }finally{
            setLoading(false);
        }

    }




  return (
    <div>

     <input type="file" 
            accept="image/*"
            onChange={handleFileChange}/>

      <button onClick={handleSearch}>
         Search
        </button> 


        <div>

         {
            results.map((url,idx)=>(

                <img 
                   key={idx}
                   src={url}
                   alt={`result-${idx}`}
                   width={200}
                   style={{margin:"10px"}}
                />



            ))



          }  



        </div>       





      
    </div>
  )
}

export default Upload
