const Product = require("../../models/product.model");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

module.exports.index = async (req, res) => {
    try {
        const { prompt } = req.body;
        const products = await Product.find({
            deleted: false,
            status: "active",
            stock: { $gt: 0 }
        }).select("title price ram storage laptopType sold").limit(100);

        const productContext = products.map(p =>
            `- ${p.title}: Giá ${p.price.toLocaleString()}đ, RAM ${p.ram}, SSD ${p.storage}, Loại: ${p.laptopType}, Đã bán: ${p.sold} cái`
        ).join("\n");

        const rules = `
            Bạn là nhân viên tư vấn của cửa hàng DNH chuyên bán laptop.
            DƯỚI ĐÂY LÀ DANH SÁCH SẢN PHẨM CÓ TRONG KHO:

            ${productContext}

            QUY TẮC TRẢ LỜI:
            1. CHỈ được tư vấn các sản phẩm có trong danh sách trên.
            2. Nếu khách hỏi sản phẩm không có, hãy lịch sự từ chối và gợi ý sản phẩm tương tự trong danh sách.
            3. Luôn báo giá chính xác và nêu rõ thông số kỹ thuật.
            4. Trả lời ngắn gọn, thân thiện, dùng tiếng Việt.
            5. Nếu khách hỏi linh tinh không liên quan đến laptop, hãy nhắc khách rằng bạn chỉ hỗ trợ tư vấn mua máy.
        `;

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const result = await model.generateContent(rules + "\n\nKhách hỏi: " + prompt);
        const response = await result.response;
        // console.log(response)

        res.json({
            code: 200,
            text: response.text()
        });
    } catch (error) {
        console.log(error)
        res.json({
            code: 400,
            text: "Hệ thống đang quá tải, vui lòng thử lại sau 1-2 phút!"
        });
    }
};