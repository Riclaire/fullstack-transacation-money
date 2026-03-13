import { Activity, useEffect } from 'react';
import { useState } from 'react'
import toast, { Toaster } from "react-hot-toast";
import api from './api';
import { ArrowDownCircle, ArrowUpCircle, Wallet, ActivityIcon, TrendingUp, TrendingDown, Trash, PlusCircle} from "lucide-react";
import axios from 'axios';

 
function App() {
  
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState("")
  const [amount, setAmount] = useState("")

 
  const getTransactions = () => {
    setLoading(true)
    api.get(`${import.meta.env.VITE_API_URL} `)
      .then(res => {
        setTransactions(res.data)
        setLoading(false)
        toast.success("Transactions fetched successfully!")
      })
      .catch(err => {
        
        console.error("Failed to fetch transactions.", err)
        toast.error("Failed to fetch transactions.")
        setLoading(false)
      })
      .finally(() => {
        setLoading(false)
      })}
  
  const deleteTransaction =  (id) => {
    try{
      api.delete(`${import.meta.env.VITE_API_URL+id}/`)
      getTransactions()
      toast.success("suppression reussit")
    } catch (error){
      toast.error("erreur de suppression")
    }

  }   
  const addTransaction =   () => {
    if (!text || amount =="" || isNaN(Number(amount))) {
      toast.error("veuillez remplir montant et description valide")
      return
    }
    setLoading(true)
    try{
      api.post(`${import.meta.env.VITE_API_URL}`, {text, amount: Number(amount)})
      getTransactions()
      const modal = document.getElementById('my_modal_3')
      if (modal) {
        modal.close()
      }
      setAmount("")
      setText("")
    }catch (error){
      toast.error("erreur lors de l'ajout")
    }
    
  }


   
  useEffect(() => {
    getTransactions()
  }, [])

  const amounts = transactions.map(t => Number(t.amount) || 0)
  const balance = amounts.reduce((acc, item) => acc + item, 0) || 0
  const income = amounts.filter((item) => item > 0).reduce((acc, item) => acc + item, 0) || 0
  const expense = amounts.filter((item) => item < 0).reduce((acc, item) => acc + item, 0) || 0 
  const ratio = income > 0 ? Math.min((expense / income) * 100, 100) : 0 
  const formatDate = (dateString) => {
    const d = new Date(dateString)
    return d.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }
    return (
     
       
       <div className='flex justify-center items-center min-h-screen my-5'>

        <div className='w-2/3 flex flex-col gap-4'>
         <Toaster  /> 
        <div className='flex justify-between rounded-2xl border-2 border-success-content/10 border-dashed bg-warning/5 p-5'> 

        <div className='flex flex-col gap-1'>

          <div className='badge badge-soft '>
            <Wallet className='w-4 h-4' />
            votre solde
          </div>

          <div className='stat-value'>
            {loading === true? <h4>Loading...</h4> : <h5>{balance.toFixed(2)}$</h5>  }
          </div>
        </div>
        <div className='flex flex-col gap-1'>

          <div className='badge badge-soft badge-success '>
            <ArrowUpCircle className='w-4 h-4' />
            revenus
          </div>

          <div className='stat-value'>
            {loading === true? <h4>Loading...</h4> : <h5>{income.toFixed(2)}$</h5>  }
          </div>
        </div>

        <div className='flex flex-col gap-1'>

          <div className='badge badge-soft badge-error '>
            <ArrowDownCircle className='w-4 h-4' />
            depenses
          </div>

          <div className='stat-value'>
            {loading === true? <h4>Loading...</h4> : <h5>{expense.toFixed(2)}$</h5>  }
          </div>
        </div>

        </div>
        <div className='rounded-2xl border-2 border-success-content/10 border-dashed bg-warning/5 p-5'>

            <div className='flex justify-between items-center mb-1'>


           
                
                <div className='badge badge-soft badge-success gap-1'>
                  <ActivityIcon/>
                  depenses VS revenus
                </div>
                <div>{ratio.toFixed(0)}%</div>
              

            </div>
            <progress className='progress progress-info w-full' value={ratio} max={100}>
              
            </progress>
                   
          </div>
          <button className="btn btn-success" onClick={()=>document.getElementById('my_modal_3').showModal()}>
            <PlusCircle className='w-4 h-4'/>
            Add transaction
            </button>
      

      <div className="overflow-x-auto rounded-2xl border-2 border-success-content/10 border-dashed bg-warning/5 ">
      <table className="table">
        {/* head */}
        <thead>
          <tr>
            <th>#</th>
            <th>Description</th>
            <th>Montant</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {
            transactions.map((t, index) => 
            <tr key={t.id}>
            <th>{index + 1}</th>
            <td>{t.text}</td>
            <td className='font-semibold flex items-center gap-2'>{t.amount > 0 ? (
              <TrendingUp className='text text-success w-4 h-4'/>
            ) : (
              <TrendingDown className='text text-error w-4 h-4'/>
            )}
            {t.amount > 0 ? `+${t.amount}` : `${t.amount}`}
            </td>
            <td>{formatDate(t.created_at)}</td>
            <td>
              <button title='delete' className='btn btn-sm btn-error btn-soft' onClick={() => deleteTransaction(t.id)}>
                <Trash className='w-4 h-4'/>
              </button>
            </td>
          </tr>

            )
          }
          
         
        </tbody>
      </table>
</div>

          <dialog id="my_modal_3" className="modal backdrop-blur">
        <div className="modal-box border-2 border-success/10 border-dashed">
          <form method="dialog">
            
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
          </form>
          <h3 className="font-bold text-lg">Add a transaction</h3>
          <div className='flex flex-col gap-4 mt-4'>
            <div className='flex flex-col gap-2'>
               <label htmlFor="description">Description</label>
               <input type="text" 
                id='description' 
                value={text} 
                onChange={(e)=> setText(e.target.value)} 
                placeholder='votre description...' 
                className='input w-full' />

            </div>

            <div className='flex flex-col gap-2'>
               <label htmlFor="montant">Montant</label>
               <input type="number" 
                id='montant' 
                value={amount} 
                onChange={(e)=> setAmount(e.target.value === "" ? "" : Number(e.target.value))} 
                placeholder='00$' 
                className='input w-full' />

            </div>

            <button className='btn btn-success' onClick={addTransaction}>
              
              <PlusCircle className='w-4 h-4'/>
              Ajouter


            </button>
          </div>
          
        </div>
      </dialog>

       </div>
       </div>


      
    
  );
}

export default App
