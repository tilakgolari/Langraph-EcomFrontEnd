import React, { useRef, useState } from 'react'
import '../Styles/ChatEcom.css'
import axios from 'axios'
import { useEffect } from "react";


const ChatEcom = () => {

  const [query,setQuery]=useState("")
  const [products,setProducts]=useState([])  
  const [file,setFile]=useState(null)
  const [results,setResults]=useState([]);
  const [loading,setLoading]=useState(false);
  const [messages,setMessages]=useState([]);
  const [matchingProducts, setMatchingProducts] = useState([]);
  const [tag,setTag]=useState(false)
  const [tagj,setTagj]=useState(false)
  const [access,setAccess]=useState(false)
  const [accessory,setAccessoryProducts]=useState([])
  
  const [response, setResponse] = useState([]);
  const [conversation, setConversation] = useState([])
  const [displayed, setDisplayed] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const STATIC_SUGGESTIONS = [
  "show tshirt",
  "show accessory",
  "show products below 500",
  "show matching shoes with tshirt"
];

const filtered=STATIC_SUGGESTIONS.filter((s) =>

    s.toLowerCase().includes(query.toLowerCase())
  )


 const handleSelect = (text) => {
    setQuery(text);
    setShowSuggestions(false);
    
  };  




// function AssistantMessage({ advice,isLast}) {

//   const [lockedAdvice,setLockedAdvice]=useState("")

//   useEffect(()=>{
//     if(isLast && advice){
//       setLockedAdvice(advice);
//     }
//   },[advice,isLast])


//   const typedText = useTypingEffect(isLast ? lockedAdvice:"", 40);

//   return (
//     <div className="chat-message-assistant">
      
//         {isLast ? (
//         <>
//           <p>{typedText}</p>
//           {typedText === lockedAdvice && (
//             <button className="assistant-button">Yes</button>
//           )}
//         </>
//       ) : (
//         <p>{advice}</p>
//       )}
//     </div>
//   );
// }

// const useTypingEffect=(text, speed = 50)=> {
//   const [displayed, setDisplayed] = useState("");

//   useEffect(() => {
//     let i = 0;
//     setDisplayed("");

//     const interval = setInterval(() => {
//       setDisplayed(prev => prev + text.charAt(i));
//       i++;
//       if (i >= text.length) clearInterval(interval);
//     }, speed);

//     return () => clearInterval(interval);
//   }, [text,speed]);

//   return displayed;
// }
  
   
 
  const bottomRef = useRef(null);

  useEffect(() => {
    // scroll into view every time conversation changes
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);



   const handleFileChange=(e)=>{
        const selectedFile=e.target.files[0]
        setFile(selectedFile)

      if (selectedFile) {
      const imgUrl = URL.createObjectURL(selectedFile);
      setMessages((prev) => [
        ...prev,
        { sender: "user", content: imgUrl, isImage: true }
      ]);
    }
    }
    

  const handleSearch=async()=>{


if (query) {
    
    
    setMessages(prev => [...prev, { sender: "user", text: query }]);

    } else if (file) {
      setMessages(prev => [...prev, { sender: "user", text: `📤 Uploaded: ${file.name}` }]);
    }

    // Bot message,This is Hardcoded and is just appended to prev
    setMessages(prev => [...prev, { sender: "bot", text: "Loading..." }]);


    try{

      let res;
      let botreply;

      if(file){

        console.log("In file")
        setLoading(true)
        setProducts([])
        setTag(true)
        const formData=new FormData();
        formData.append("upload_img",file);

        res=await fetch("http://localhost:8000/search_by_image",{
          method: "POST",
          body: formData,
        });


       
        const data=await res.json();

        console.log(data.message)

          if (data.message === "No matches") {
            botreply = "Not found";
            setMatchingProducts([]);  
            setTagj(false);    
            
             setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { sender: "bot", text: botreply };
        return updated;
      });
                                          }

          else{
            
        const urls=data.matched_ids.map(
          (id)=> `http://localhost:8000/image/${id}`
        )


        botreply="Found Similar Products"
        setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { sender: "bot", text: botreply };

        return updated;



      });
        setResults(urls);
         setFile(null)
         setQuery('')
         console.log(urls)
          }                                






       
           setTimeout(() => {
      setLoading(false);
    }, 1200);
         


      }



      //if keyword macthing
          else if (query.trim().includes("matching") ){
       

           setFile(null);
           
           setLoading(true)
          console.log("Matching")
          const res=await fetch("http://localhost:8000/ask",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({question:query})

  });  

 

        const data=await res.json();

        console.log(data.message)

        if (data.message === "No Matches") {
            botreply = "Not found";
            setMatchingProducts([]);  
            setTagj(false);       
                                          }



        else{
            botreply="Found Products"
         console.log(data.result)
        setMatchingProducts(data.result)
        setTagj(true)
         setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { sender: "bot", text: botreply };
        return updated;
      });

        }


       


        
       setTimeout(() => {
      setLoading(false);

      setQuery("")
    }, 1200);



      }


      //accessory
          else if (query.trim().includes("accessory","accessories") ){
       
           setAccess(true)
           setFile(null);
           setLoading(true)
          console.log("Matching")
          const res=await fetch("http://localhost:8000/ask",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({question:query})

  });  



        const data=await res.json();
         botreply="Found Accessories"
         console.log(data.result)
        setAccessoryProducts(data.result)


         setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { sender: "bot", text: botreply };
        return updated;
      });


        
       setTimeout(() => {
      setLoading(false);
      setQuery("")
    }, 1200);



      }



     


      //overall search

      else if (query.trim() !== ""){

           setResults([]); 
           setFile(null);
           setLoading(true)
           setMatchingProducts("")
          
          const res=await fetch("http://localhost:8000/ask",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({question:query})

  });  



        const data=await res.json();
         botreply="Found Products"
         console.log(data.result)
        // setProducts(data.result)
   

          setConversation(prev=>[...prev,

            {
              products:data.result,
              advice:""
            }



          ])


          
          setTimeout(() => {
      setLoading(false);
      setQuery("")
     
    }, 2000);





    const assistantRes = await axios.get("http://127.0.0.1:8000/assistant", {
      params: { query }
    });

      
        setTimeout(() => {
  setConversation(prev => {
    const updated = [...prev];
   
    updated[updated.length - 1].advice = assistantRes.data.assistant;
   
    return updated;
  });
}, 500);


   
  


            setResponse(prev =>[...prev,assistantRes.data.assistant]);
        // setProducts(prev => [...prev,data.result]);


         setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { sender: "bot", text: botreply };
        return updated;
      });


        
   


     
     
      }



    }catch(err){
      console.error(err);
       alert("Error searching images");


    }


  }

// const lastResponse = response.length > 0 ? response[response.length - 1] : "";
// const typedText = useTypingEffect(lastResponse || "", 40);
// console.log(response)


  return (

    <div>
    <div className="chat-ecom-container">


            {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}


        
        <div className="chat-messages">

           {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.sender}`}>
             {msg.isImage ? (
              <img src={msg.content} alt="uploaded" width="150" />

              
            ) : (
              msg.text
              
            )}
          </div>

          
        ))}

        <div ref={bottomRef} />

        </div>
          
              {/* //suggestion */}
             <div className="relative w-80">
                  {
                showSuggestions  && filtered.length > 0 &&(
                    
                    <ul className="suggest">
                       {
                  filtered.map((s,i) =>(
                    <li key={i}
                     onClick={()=> handleSelect(s)}
                     className="suggest-list">
                       {s}
                    </li>

                    ))
                  } 
                      </ul>
                    
                 
                )

               } 

              </div>
             
{/* 
           chat-bar     */}
           <div className="chat-search-bar">

            <input value={query} 
                  type="text"
                placeholder="Search for products..."
                 onFocus={() => query && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                onChange={(e)=>
                {setQuery(e.target.value)
                  setShowSuggestions(true)
                }
                }/>

            <button onClick={handleSearch}>Search</button>



           {/* Image      */}
          <label htmlFor="file-upload" className="upload-btn">
              Image
            </label>
           <input
              id="file-upload"
              type="file" 
              accept="image/*"
              onChange={handleFileChange}/>

        </div>   


           </div>   

          
            {/* //Matching      */}
        { tag && <h4 class="matching-heading">Matching Items</h4>} 
        <div className="products-container">
          

         {
            results.map((url,idx)=>(
              <div  key={idx} className="product-card">

                  
                  <img 
                   key={idx}
                   src={url}
                   alt={`result-${idx}`}
                   width={200}
                   style={{margin:"10px"}}
                />


              </div>
             

            ))

          }  


        </div>       


        {/* Results Display */}

    {tagj && <h4 class="matching-heading">Suggested-Clothes</h4>} 
   <div className="products-container-jeans">

        
     {
    matchingProducts.length > 0 && (
   
      <>
      
      { matchingProducts.map((p) => (

        
        <div key={p.id} className="product-card">
          
          <img src={p.image_url} alt={p.name} />
          <h3 className="product-price">Rs:{p.price}</h3>
          <h3>{p.name}</h3>
        </div>
      ))}
      </>
     
          )}
    </div>                 
  
          
          


        <div>
          {

            conversation.map((block,i)=>(
                
              <div key={i} className='block'>

                  <div className='products-containerb'>

                     

                    {
                      block.products.map((p,idx)=>(

                        <div key={idx} className="product-card">
                        
                          <img src={p.image_url} alt={p.name} />
                          
                  <h3 className="product-price">Rs:{p.price}</h3>
                          

                       </div>

                      ))}

                  </div>

                   <div className="chat-message-assistant">
                   
                   
                { block.advice ? (
                  <>
                    {block.advice && <h4>Fashion Assistant: &#127893;</h4>}
                    <p>{block.advice}</p>
                    {/* <AssistantMessage advice={block.advice} isLast={i === conversation.length - 1}/> */}
                    {/* {typedText} */}

                    {/* {response.map((item,index)=>(
                      <li key={index}>{item}</li>
                      
                    ))} */}
                    
                    {block.advice && <button className="assistant-button">Yes</button>}
                     <div ref={bottomRef} />
                  </>
                ) : (
                  <div>
                    <h4>Fashion Assistant</h4>
                    <h4>Thinking <span className="typing-dots"><span>.</span><span>.</span><span>.</span></span></h4>
                  </div>
                )}

                
                      
                  </div>


              </div>

            ))

          }
        </div>



        {/* {access && <h4 class="matching-heading">Your Accessories</h4>}  */}
         <div className="products-container">

             
            { 
                
                accessory.map((p) =>(
                      
                    <div key={p.id} className="product-card">
                    
                    <img src={p.image_url} alt={p.name}/>
                    <h3>{p.name}</h3>
                    <h3 className='product-price '>Rs:{p.price}</h3>
                    </div>   
                    
                ))
            }

        </div>



    
    </div>
  )
}

export default ChatEcom
