import { Tag, Typography } from "antd";
const { Text } = Typography;

export const baseColumns = [
  {
    title: "STT",
    key: "index",
    render: (_, __, index) => index + 1,
    width: 60,
    fixed: "left",
    align: "center"
  },
  {
    title: "Câu hỏi",
    dataIndex: "question_text",
    key: "question_text",
    width: 250,
    render: (questionText) => (
      questionText ? (
        <div style={{ 
          whiteSpace: 'pre-wrap', 
          wordBreak: 'break-word',
          lineHeight: '1.4',
          maxHeight: '100px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 4,
          WebkitBoxOrient: 'vertical',
          position: 'relative'
        }}>
          {questionText}
          {questionText.length > 150 && (
            <span style={{ 
              position: 'absolute', 
              bottom: 0, 
              right: 0, 
              background: 'white', 
              paddingLeft: '10px',
              color: '#999'
            }}>
              ...
            </span>
          )}
        </div>
      ) : (
        <Text type="secondary">-</Text>
      )
    ),
  },
  {
    title: "Thứ tự",
    dataIndex: "question_order",
    key: "question_order",
    width: 80,
    align: "center",
    sorter: (a, b) => a.question_order - b.question_order,
    render: (question_order) => (
      <Tag color="blue">{question_order}</Tag>
    ),
  },
  {
    title: "Bài tập",
    dataIndex: "exercise_title",
    key: "exercise_title",
  },
  {
    title: "Tùy chọn",
    dataIndex: "options",
    key: "options",
    width: 200,
    render: (options) => {
      if (!options) return <Text type="secondary">-</Text>;
      try {
        const opts = typeof options === "string" ? JSON.parse(options) : options;
        let displayText = '';
        
        // Nếu là Array (format mới)
        if (Array.isArray(opts)) {
          displayText = opts.map((option, index) => 
            `${String.fromCharCode(65 + index)}: ${option}`
          ).join("\n");
        }
        // Nếu là Object (format cũ)
        else if (typeof opts === 'object') {
          displayText = Object.entries(opts).map(([key, value]) => `${key}: ${value}`).join("\n");
        }
        else {
          return <Text type="secondary">-</Text>;
        }
        
        return (
          <div style={{ 
            whiteSpace: 'pre-wrap', 
            wordBreak: 'break-word',
            lineHeight: '1.4',
            maxHeight: '80px',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 4,
            WebkitBoxOrient: 'vertical',
            position: 'relative'
          }}>
            {displayText}
            {displayText.length > 100 && (
              <span style={{ 
                position: 'absolute', 
                bottom: 0, 
                right: 0, 
                background: 'white', 
                paddingLeft: '10px',
                color: '#999'
              }}>
                ...
              </span>
            )}
          </div>
        );
      } catch (err) {
        return <Text type="secondary">-</Text>;
      }
    },
  },
  {
    title: "Đáp án",
    dataIndex: "correct_answer",
    key: "correct_answer",
  },
  // {
  //   title: "Giải thích đáp án",
  //   dataIndex: "explanation",
  //   key: "explanation",
  //   width: 300,
  //   render: (explanation) => (
  //     explanation ? (
  //       <div style={{ 
  //         whiteSpace: 'pre-wrap', 
  //         wordBreak: 'break-word',
  //         lineHeight: '1.4',
  //         maxHeight: '120px',
  //         overflow: 'hidden',
  //         display: '-webkit-box',
  //         WebkitLineClamp: 5,
  //         WebkitBoxOrient: 'vertical',
  //         position: 'relative'
  //       }}>
  //         {explanation}
  //         {explanation.length > 200 && (
  //           <span style={{ 
  //             position: 'absolute', 
  //             bottom: 0, 
  //             right: 0, 
  //             background: 'white', 
  //             paddingLeft: '10px',
  //             color: '#999'
  //           }}>
  //             ...
  //           </span>
  //         )}
  //       </div>
  //     ) : (
  //       <Text type="secondary">-</Text>
  //     )
  //   ),
  // },
  {
    title: "Dạng bài",
    dataIndex: "type",
    key: "type",
    render: (type) => {
      const typeMap = {
        multiple_choice: "Trắc nghiệm",
        fill_blank: "Điền vào chỗ trống",
        writing: "Viết đoạn văn",
        listening: "Nghe",
      };
      return typeMap[type] || type; // nếu không map được thì hiển thị nguyên giá trị
    },
  },
  // {
  //   title: "Audio URL",
  //   dataIndex: "audio_url",
  //   key: "audio_url",
  //   ellipsis: true,
  //   render: (url) =>
  //     url ? (
  //       <a href={url} target="_blank" rel="noopener noreferrer">
  //         Nghe audio
  //       </a>
  //     ) : (
  //       <Text type="secondary">-</Text>
  //     ),
  // },
];
